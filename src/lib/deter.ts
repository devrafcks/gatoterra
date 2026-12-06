/**
 * INPE DETER: near-real-time alerts of forest cover change, read from the
 * public TerraBrasilis WFS (CORS open). Alerts support enforcement; they are
 * not the official annual rate, which is PRODES.
 */

import { SourceError } from "./http.ts";

export const TB_OWS = "https://terrabrasilis.dpi.inpe.br/geoserver/ows";

export type DeterBiome = "amazonia" | "cerrado";

export const DETER_LAYERS: Record<DeterBiome, { layer: string; name: string; bbox: [number, number, number, number] }> = {
  amazonia: { layer: "deter-amz:deter_amz", name: "Amazônia", bbox: [-74, -18.5, -43, 5.5] },
  cerrado: { layer: "deter-cerrado-nb:deter_cerrado", name: "Cerrado", bbox: [-61, -25, -41, -2] },
};

export const DETER_CLASSES: Record<string, { label: string; loss: boolean }> = {
  DESMATAMENTO_CR: { label: "Desmatamento com solo exposto", loss: true },
  DESMATAMENTO_VEG: { label: "Desmatamento com vegetação", loss: true },
  MINERACAO: { label: "Mineração", loss: true },
  DEGRADACAO: { label: "Degradação", loss: false },
  CICATRIZ_DE_QUEIMADA: { label: "Cicatriz de queimada", loss: false },
  CS_DESORDENADO: { label: "Corte seletivo desordenado", loss: false },
  CS_GEOMETRICO: { label: "Corte seletivo geométrico", loss: false },
};

export interface DeterAlert {
  date: string;
  cls: string;
  /** km² inside the municipality. */
  km2: number;
  municipality: string;
  uf: string;
}

export interface DeterSummary {
  count: number;
  km2: number;
  lossKm2: number;
  latest: string | null;
  classes: { cls: string; label: string; km2: number; n: number }[];
  ufs: { uf: string; km2: number }[];
  municipios: { name: string; uf: string; km2: number; n: number }[];
  weeks: { start: string; km2: number }[];
}

export function deterUrl(biome: DeterBiome, since: string, json = true) {
  const q = new URLSearchParams({
    service: "WFS",
    version: "2.0.0",
    request: "GetFeature",
    typeName: DETER_LAYERS[biome].layer,
    outputFormat: json ? "application/json" : "csv",
    propertyName: "view_date,classname,areamunkm,municipality,uf",
    CQL_FILTER: `view_date>='${since}'`,
  });
  return `${TB_OWS}?${q}`;
}

export async function loadDeter(biome: DeterBiome, since: string, signal?: AbortSignal): Promise<DeterAlert[]> {
  const res = await fetch(deterUrl(biome, since), { signal });
  if (!res.ok) throw new SourceError("network", `O TerraBrasilis respondeu ${res.status}`, res.status);
  const json = (await res.json()) as { features?: { properties: Record<string, unknown> }[] };
  if (!Array.isArray(json.features)) throw new SourceError("format", "O TerraBrasilis devolveu algo que não são alertas.");
  return json.features
    .map((f) => ({
      date: String(f.properties.view_date ?? "").slice(0, 10),
      cls: String(f.properties.classname ?? ""),
      km2: Number(f.properties.areamunkm),
      municipality: String(f.properties.municipality ?? "").trim(),
      uf: String(f.properties.uf ?? "").trim(),
    }))
    .filter((a) => a.date && Number.isFinite(a.km2) && a.km2 >= 0);
}

const DAY = 86_400_000;

/** Monday-free weeks: 7-day buckets counted back from `end`. */
export function summarizeDeter(alerts: DeterAlert[], since: string, end: string): DeterSummary {
  const sum = (xs: DeterAlert[]) => xs.reduce((s, a) => s + a.km2, 0);
  const group = <K extends string>(key: (a: DeterAlert) => K) => {
    const m = new Map<K, DeterAlert[]>();
    for (const a of alerts) {
      const k = key(a);
      if (!k) continue;
      m.set(k, [...(m.get(k) ?? []), a]);
    }
    return m;
  };
  const classes = [...group((a) => a.cls)].map(([cls, xs]) => ({ cls, label: DETER_CLASSES[cls]?.label ?? cls, km2: sum(xs), n: xs.length })).sort((a, b) => b.km2 - a.km2);
  const ufs = [...group((a) => a.uf)].map(([uf, xs]) => ({ uf, km2: sum(xs) })).sort((a, b) => b.km2 - a.km2);
  const municipios = [...group((a) => (a.municipality ? `${a.municipality}|${a.uf}` : ""))]
    .map(([k, xs]) => ({ name: k.split("|")[0], uf: k.split("|")[1], km2: sum(xs), n: xs.length }))
    .sort((a, b) => b.km2 - a.km2)
    .slice(0, 10);

  const endMs = Date.parse(`${end}T00:00:00Z`);
  const startMs = Date.parse(`${since}T00:00:00Z`);
  const nWeeks = Math.max(1, Math.ceil((endMs - startMs + DAY) / (7 * DAY)));
  const weeks = Array.from({ length: nWeeks }, (_, i) => {
    const s = endMs - (nWeeks - i) * 7 * DAY + DAY;
    return { start: new Date(s).toISOString().slice(0, 10), km2: 0 };
  });
  for (const a of alerts) {
    const t = Date.parse(`${a.date}T00:00:00Z`);
    const i = nWeeks - 1 - Math.floor((endMs - t) / (7 * DAY));
    if (i >= 0 && i < nWeeks) weeks[i].km2 += a.km2;
  }

  return {
    count: alerts.length,
    km2: sum(alerts),
    lossKm2: sum(alerts.filter((a) => DETER_CLASSES[a.cls]?.loss)),
    latest: alerts.reduce<string | null>((m, a) => (m === null || a.date > m ? a.date : m), null),
    classes,
    ufs,
    municipios,
    weeks,
  };
}

/** A styled WMS map: biome outlines in paper and moss, alerts in brasa. */
export function deterMapUrl(biome: DeterBiome, since: string, width = 930) {
  const { layer, bbox } = DETER_LAYERS[biome];
  const height = Math.round((width * (bbox[3] - bbox[1])) / (bbox[2] - bbox[0]));
  const poly = (name: string, fill: string, stroke: string, sw: number) =>
    `<NamedLayer><Name>${name}</Name><UserStyle><FeatureTypeStyle><Rule><PolygonSymbolizer><Fill><CssParameter name="fill">${fill}</CssParameter></Fill><Stroke><CssParameter name="stroke">${stroke}</CssParameter><CssParameter name="stroke-width">${sw}</CssParameter></Stroke></PolygonSymbolizer></Rule></FeatureTypeStyle></UserStyle></NamedLayer>`;
  const sld = `<StyledLayerDescriptor version="1.0.0" xmlns="http://www.opengis.net/sld" xmlns:ogc="http://www.opengis.net/ogc">${poly("prodes-brasil-nb:biomas_brasil", "#E8EADB", "#78936C", 0.8)}${poly(layer, "#A44D32", "#A44D32", 1.6)}</StyledLayerDescriptor>`;
  const q = new URLSearchParams({
    service: "WMS",
    version: "1.1.1",
    request: "GetMap",
    layers: `prodes-brasil-nb:biomas_brasil,${layer}`,
    styles: ",",
    bbox: bbox.join(","),
    width: String(width),
    height: String(height),
    srs: "EPSG:4326",
    format: "image/png",
    transparent: "true",
    CQL_FILTER: `INCLUDE;view_date>='${since}'`,
    SLD_BODY: sld,
  });
  return { url: `${TB_OWS}?${q}`, width, height };
}
