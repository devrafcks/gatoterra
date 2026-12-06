/**
 * River discharge from GloFAS (Copernicus), served by the Open-Meteo Flood
 * API. It is a hydrological model on a ~5 km grid, not a gauge. The grid cell
 * nearest a municipality's centre is often a small stream, so we sample the
 * municipality's bounding box and keep the cell with the largest mean flow.
 */

import { SourceError } from "./http.ts";

const API = "https://flood-api.open-meteo.com/v1/flood";

export interface RiverCell {
  lat: number;
  lon: number;
  mean: number;
}

export async function findMainRiver(bbox: [number, number, number, number], signal?: AbortSignal): Promise<RiverCell> {
  const [w, s, e, n] = bbox;
  const lats: number[] = [];
  const lons: number[] = [];
  const k = 5;
  for (let i = 0; i < k; i++)
    for (let j = 0; j < k; j++) {
      lats.push(s + ((n - s) * (i + 0.5)) / k);
      lons.push(w + ((e - w) * (j + 0.5)) / k);
    }
  const end = new Date(Date.now() - 86_400_000).toISOString().slice(0, 10);
  const start = new Date(Date.now() - 366 * 86_400_000).toISOString().slice(0, 10);
  const q = new URLSearchParams({ latitude: lats.map((x) => x.toFixed(3)).join(","), longitude: lons.map((x) => x.toFixed(3)).join(","), daily: "river_discharge", start_date: start, end_date: end });
  const res = await fetch(`${API}?${q}`, { signal });
  if (!res.ok) throw new SourceError("network", `O serviço de vazão respondeu ${res.status}`, res.status);
  const json = (await res.json()) as { latitude: number; longitude: number; daily?: { river_discharge: (number | null)[] } }[];
  const cells = (Array.isArray(json) ? json : [json]).map((c) => {
    const v = (c.daily?.river_discharge ?? []).filter((x): x is number => x !== null);
    return { lat: c.latitude, lon: c.longitude, mean: v.length ? v.reduce((a, b) => a + b, 0) / v.length : -1 };
  });
  const best = cells.sort((a, b) => b.mean - a.mean)[0];
  if (!best || best.mean < 0) throw new SourceError("coverage", "O modelo não tem rio nesta área.");
  return best;
}

export interface Discharge {
  time: string[];
  q: (number | null)[];
}

export async function loadDischarge(lat: number, lon: number, signal?: AbortSignal): Promise<Discharge> {
  const end = new Date().toISOString().slice(0, 10);
  const q = new URLSearchParams({ latitude: String(lat), longitude: String(lon), daily: "river_discharge", start_date: "1997-01-01", end_date: end });
  const res = await fetch(`${API}?${q}`, { signal });
  if (!res.ok) throw new SourceError("network", `O serviço de vazão respondeu ${res.status}`, res.status);
  const json = (await res.json()) as { daily?: { time: string[]; river_discharge: (number | null)[] } };
  if (!json.daily) throw new SourceError("format", "O serviço de vazão devolveu um formato inesperado.");
  return { time: json.daily.time, q: json.daily.river_discharge };
}

const quantile = (sorted: number[], p: number) => {
  if (!sorted.length) return null;
  const i = (sorted.length - 1) * p;
  const lo = Math.floor(i);
  const hi = Math.ceil(i);
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (i - lo);
};

export interface WaterSummary {
  years: { year: number; mean: number | null; min: number | null; complete: boolean }[];
  /** Per day of year (0–365): 10th, 50th and 90th percentile over the reference years. */
  envelope: { p10: number | null; p50: number | null; p90: number | null }[];
  thisYear: { year: number; q: (number | null)[] };
  lastYear: { year: number; q: (number | null)[] };
  refFrom: number;
  refTo: number;
  latest: { date: string; q: number; median: number | null } | null;
}

const doy = (iso: string) => {
  const d = Date.parse(`${iso}T00:00:00Z`);
  const y = Date.UTC(Number(iso.slice(0, 4)), 0, 1);
  return Math.min(365, Math.floor((d - y) / 86_400_000));
};

export function summarizeWater(d: Discharge, today = new Date().toISOString().slice(0, 10)): WaterSummary {
  const nowYear = Number(today.slice(0, 4));
  const byYear = new Map<number, (number | null)[]>();
  d.time.forEach((t, i) => {
    if (t > today) return;
    const y = Number(t.slice(0, 4));
    if (!byYear.has(y)) byYear.set(y, Array(366).fill(null));
    byYear.get(y)![doy(t)] = d.q[i];
  });
  const years = [...byYear.keys()].sort((a, b) => a - b).map((year) => {
    const v = byYear.get(year)!.filter((x): x is number => x !== null);
    const complete = year < nowYear && v.length >= 360;
    return { year, mean: v.length ? v.reduce((a, b) => a + b, 0) / v.length : null, min: v.length ? Math.min(...v) : null, complete };
  });
  const ref = years.filter((y) => y.complete && y.mean !== null).map((y) => y.year);
  const envelope = Array.from({ length: 366 }, (_, k) => {
    const vals = ref.map((y) => byYear.get(y)![k]).filter((x): x is number => x !== null).sort((a, b) => a - b);
    return { p10: quantile(vals, 0.1), p50: quantile(vals, 0.5), p90: quantile(vals, 0.9) };
  });
  let latest: WaterSummary["latest"] = null;
  for (let i = d.time.length - 1; i >= 0; i--) {
    if (d.time[i] <= today && d.q[i] !== null) {
      latest = { date: d.time[i], q: d.q[i]!, median: envelope[doy(d.time[i])].p50 };
      break;
    }
  }
  return {
    years: years.filter((y) => y.complete),
    envelope,
    thisYear: { year: nowYear, q: byYear.get(nowYear) ?? Array(366).fill(null) },
    lastYear: { year: nowYear - 1, q: byYear.get(nowYear - 1) ?? Array(366).fill(null) },
    refFrom: ref[0] ?? nowYear,
    refTo: ref.at(-1) ?? nowYear,
    latest,
  };
}
