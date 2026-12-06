/**
 * INPE Programa Queimadas: daily CSV files of heat detections ("focos"),
 * served with CORS by dataserver-coids.inpe.br. Files are named by UTC day,
 * kept for about 30 days and refreshed through the day.
 *
 * A focus is a hot pixel seen by one satellite pass. It is not a fire, not a
 * burned area and not evidence of an illegal fire; one fire can produce many
 * detections, and different satellites see the same fire.
 */

import { SourceError } from "./http.ts";

export const INPE_DAILY = "https://dataserver-coids.inpe.br/queimadas/queimadas/focos/csv/diario/Brasil/";

export interface Focus {
  lat: number;
  lon: number;
  /** Epoch ms, UTC. */
  t: number;
  sat: string;
  municipio: string;
  uf: string;
  ibge: number;
  bioma: string;
  /** Fire radiative power, MW (null when absent). */
  frp: number | null;
  /** Days without rain, model estimate (null when absent). */
  dry: number | null;
}

export type Window = 24 | 48 | 168;
export const WINDOWS: { hours: Window; label: string }[] = [
  { hours: 24, label: "24 horas" },
  { hours: 48, label: "48 horas" },
  { hours: 168, label: "7 dias" },
];

const UF_BY_NAME: Record<string, string> = {
  "ACRE": "AC", "ALAGOAS": "AL", "AMAPÁ": "AP", "AMAZONAS": "AM", "BAHIA": "BA", "CEARÁ": "CE", "DISTRITO FEDERAL": "DF",
  "ESPÍRITO SANTO": "ES", "GOIÁS": "GO", "MARANHÃO": "MA", "MATO GROSSO": "MT", "MATO GROSSO DO SUL": "MS", "MINAS GERAIS": "MG",
  "PARÁ": "PA", "PARAÍBA": "PB", "PARANÁ": "PR", "PERNAMBUCO": "PE", "PIAUÍ": "PI", "RIO DE JANEIRO": "RJ", "RIO GRANDE DO NORTE": "RN",
  "RIO GRANDE DO SUL": "RS", "RONDÔNIA": "RO", "RORAIMA": "RR", "SANTA CATARINA": "SC", "SÃO PAULO": "SP", "SERGIPE": "SE", "TOCANTINS": "TO",
};

function dayKey(d: Date) {
  return d.toISOString().slice(0, 10).replace(/-/g, "");
}

export function dailyUrl(d: Date) {
  return `${INPE_DAILY}focos_diario_br_${dayKey(d)}.csv`;
}

/** Parses one daily file. Rows that fail validation are skipped, never zeroed. */
export function parseFocos(text: string): Focus[] {
  const lines = text.split(/\r?\n/);
  const header = lines[0]?.split(",") ?? [];
  const col = (name: string) => header.indexOf(name);
  const iLat = col("lat"), iLon = col("lon"), iT = col("data_hora_gmt"), iSat = col("satelite"), iMun = col("municipio"),
    iUf = col("estado"), iIbge = col("municipio_id"), iBio = col("bioma"), iFrp = col("frp"), iDry = col("numero_dias_sem_chuva");
  if ([iLat, iLon, iT, iSat].some((i) => i < 0)) throw new SourceError("format", "O arquivo do INPE mudou de formato.");
  const out: Focus[] = [];
  for (let k = 1; k < lines.length; k++) {
    const line = lines[k];
    if (!line) continue;
    const c = line.split(",");
    const lat = Number(c[iLat]);
    const lon = Number(c[iLon]);
    const t = Date.parse(`${c[iT].trim().replace(" ", "T")}Z`);
    if (!Number.isFinite(lat) || !Number.isFinite(lon) || !Number.isFinite(t)) continue;
    if (lat < -35 || lat > 6 || lon < -75 || lon > -28) continue;
    const frp = Number(c[iFrp]);
    const dry = Number(c[iDry]);
    out.push({
      lat,
      lon,
      t,
      sat: c[iSat]?.trim() ?? "",
      municipio: c[iMun]?.trim() ?? "",
      uf: UF_BY_NAME[c[iUf]?.trim().toUpperCase() ?? ""] ?? "",
      ibge: Number(c[iIbge]) || 0,
      bioma: c[iBio]?.trim() ?? "",
      frp: c[iFrp] && Number.isFinite(frp) && frp >= 0 ? frp : null,
      dry: c[iDry] && Number.isFinite(dry) && dry >= 0 && dry < 999 ? dry : null,
    });
  }
  return out;
}

export interface FocosResult {
  focos: Focus[];
  /** Window actually requested, ms UTC. */
  from: number;
  to: number;
  /** Most recent detection in the files. */
  latest: number | null;
  /** Days we could not read (missing files are not zero). */
  missingDays: string[];
  files: string[];
  fetchedAt: number;
}

const cache = new Map<string, { at: number; focos: Focus[] }>();
const TTL = 10 * 60 * 1000;

const inflight = new Map<string, Promise<Focus[] | null>>();

/** One download per file at a time; callers that abort only stop waiting. */
function readDay(d: Date, signal?: AbortSignal): Promise<Focus[] | null> {
  const url = dailyUrl(d);
  const hit = cache.get(url);
  if (hit && Date.now() - hit.at < TTL) return Promise.resolve(hit.focos);
  let p = inflight.get(url);
  if (!p) {
    p = fetchDay(url).finally(() => inflight.delete(url));
    inflight.set(url, p);
  }
  if (!signal) return p;
  return new Promise((resolve, reject) => {
    const abort = () => reject(new DOMException("Aborted", "AbortError"));
    if (signal.aborted) return abort();
    signal.addEventListener("abort", abort, { once: true });
    p.then(resolve, reject).finally(() => signal.removeEventListener("abort", abort));
  });
}

async function fetchDay(url: string): Promise<Focus[] | null> {
  const res = await fetch(url);
  if (res.status === 404) return null;
  if (!res.ok) throw new SourceError("network", `INPE respondeu ${res.status}`, res.status);
  const text = await res.text();
  if (!text.startsWith("id,") && !text.startsWith("﻿id,")) {
    // An HTML error page is not an empty day.
    if (text.length < 400) return null;
    throw new SourceError("format", "O INPE devolveu algo que não é o arquivo de focos.");
  }
  const focos = parseFocos(text.replace(/^﻿/, ""));
  cache.set(url, { at: Date.now(), focos });
  return focos;
}

/** Loads every detection in the last `hours`, from the daily files that cover it. */
export async function loadFocos(hours: number, signal?: AbortSignal, now = Date.now()): Promise<FocosResult> {
  const to = now;
  const from = now - hours * 3600_000;
  const days: Date[] = [];
  const start = new Date(from);
  start.setUTCHours(0, 0, 0, 0);
  for (let d = start; d.getTime() <= to; d = new Date(d.getTime() + 86_400_000)) days.push(d);

  const results = await Promise.all(
    days.map(async (d) => {
      try {
        return { d, focos: await readDay(d, signal) };
      } catch (err) {
        if ((err as Error).name === "AbortError") throw err;
        return { d, focos: null, err };
      }
    }),
  );
  const okDays = results.filter((r) => r.focos);
  if (!okDays.length) {
    throw new SourceError("network", "Não conseguimos consultar o INPE agora.");
  }
  const focos: Focus[] = [];
  let latest: number | null = null;
  for (const r of okDays) {
    for (const f of r.focos!) {
      if (latest === null || f.t > latest) latest = f.t;
      if (f.t >= from && f.t <= to) focos.push(f);
    }
  }
  // Today's file may legitimately not exist yet in the first hours (UTC).
  const todayKey = dayKey(new Date(now));
  const missingDays = results.filter((r) => !r.focos && dayKey(r.d) !== todayKey).map((r) => r.d.toISOString().slice(0, 10));
  return { focos, from, to, latest, missingDays, files: okDays.map((r) => dailyUrl(r.d)), fetchedAt: Date.now() };
}

/** Count per key, sorted descending. */
export function countBy<T>(items: T[], key: (x: T) => string) {
  const m = new Map<string, number>();
  for (const x of items) {
    const k = key(x);
    if (!k) continue;
    m.set(k, (m.get(k) ?? 0) + 1);
  }
  return [...m.entries()].sort((a, b) => b[1] - a[1]);
}
