/**
 * Panorama do Fogo: pure summaries of INPE detections for the dashboard.
 * Days are Brasília days (UTC-3, no daylight saving). A day touched by a
 * daily file we could not read is a gap (null), never zero.
 */

import type { Focus } from "./inpe.ts";

const BRT = 3 * 3600_000;
const HOUR = 3600_000;
const DAY = 86_400_000;

/** Brasília calendar day of an instant, YYYY-MM-DD. */
export const brtDay = (t: number) => new Date(t - BRT).toISOString().slice(0, 10);
/** Brasília hour of day, 0 to 23. */
export const brtHour = (t: number) => new Date(t - BRT).getUTCHours();

export interface PanoramaDay {
  key: string;
  /** Detections that day; null when a source file is missing. */
  n: number | null;
  /** Today, still running. */
  partial: boolean;
}

export interface Panorama {
  total: number;
  days: PanoramaDay[];
  last24: number;
  prev24: number | null;
  week: number | null;
  prevWeek: number | null;
  biomes: { name: string; n: number }[];
  ufs: { uf: string; total: number; cells: (number | null)[] }[];
  /** Municipalities with at least one detection in the last 24 h. */
  municipios24: number;
  /** Detections per Brasília hour of day, last 7 × 24 h. */
  hours: number[];
  meanFrp: number | null;
}

export interface PanoramaInput {
  now: number;
  /** Start of the window actually loaded, ms UTC. */
  from: number;
  /** UTC days (YYYY-MM-DD) whose file could not be read. */
  missingDays?: string[];
  /** Number of Brasília days in the bar chart, newest last. */
  ndays?: number;
}

export function buildPanorama(focos: Focus[], { now, from, missingDays = [], ndays = 14 }: PanoramaInput): Panorama {
  const missing = new Set(missingDays);
  /** True when [a, b] is inside the loaded window and touches no missing file. */
  const covered = (a: number, b: number) => {
    if (a < from) return false;
    for (let t = a - (a % DAY); t <= b; t += DAY) if (missing.has(new Date(t).toISOString().slice(0, 10))) return false;
    return true;
  };
  const count = (a: number, b: number) => focos.reduce((n, f) => (f.t > a && f.t <= b ? n + 1 : n), 0);
  const range = (a: number, b: number) => (covered(a, b) ? count(a, b) : null);

  // Daily bars: the last `ndays` Brasília days, today last and partial.
  const todayKey = brtDay(now);
  const keys: string[] = [];
  for (let i = ndays - 1; i >= 0; i--) keys.push(brtDay(now - i * DAY));
  const byDay = new Map<string, number>();
  for (const f of focos) {
    const k = brtDay(f.t);
    byDay.set(k, (byDay.get(k) ?? 0) + 1);
  }
  const dayStart = (k: string) => Date.parse(`${k}T03:00:00Z`);
  const days: PanoramaDay[] = keys.map((key) => {
    const a = dayStart(key);
    const b = Math.min(a + DAY - 1, now);
    return { key, n: covered(a, b) ? (byDay.get(key) ?? 0) : null, partial: key === todayKey };
  });

  const recent = focos.filter((f) => f.t > now - DAY && f.t <= now);
  const biomeMap = new Map<string, number>();
  for (const f of recent) if (f.bioma) biomeMap.set(f.bioma, (biomeMap.get(f.bioma) ?? 0) + 1);

  // UF × day matrix over the bar window, top 8 states.
  const inBars = focos.filter((f) => keys.includes(brtDay(f.t)));
  const ufTotals = new Map<string, number>();
  for (const f of inBars) if (f.uf) ufTotals.set(f.uf, (ufTotals.get(f.uf) ?? 0) + 1);
  const ufs = [...ufTotals.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([uf, total]) => ({
      uf,
      total,
      cells: days.map((d) => (d.n === null ? null : inBars.reduce((n, f) => (f.uf === uf && brtDay(f.t) === d.key ? n + 1 : n), 0))),
    }));

  const hours = Array.from({ length: 24 }, () => 0);
  for (const f of focos) if (f.t > now - 7 * DAY && f.t <= now) hours[brtHour(f.t)]++;

  const frps = recent.map((f) => f.frp).filter((x): x is number => x !== null);

  return {
    total: focos.length,
    days,
    last24: recent.length,
    prev24: range(now - 2 * DAY, now - DAY),
    week: range(now - 7 * DAY, now),
    prevWeek: range(now - 14 * DAY, now - 7 * DAY),
    biomes: [...biomeMap.entries()].sort((a, b) => b[1] - a[1]).map(([name, n]) => ({ name, n })),
    ufs,
    municipios24: new Set(recent.map((f) => f.ibge).filter(Boolean)).size,
    hours,
    meanFrp: frps.length ? frps.reduce((s, x) => s + x, 0) / frps.length : null,
  };
}

/** Percent change; null when it cannot be computed (no base or a gap). */
export function change(now: number | null, prev: number | null) {
  if (now === null || prev === null || prev === 0) return null;
  return ((now - prev) / prev) * 100;
}

/** Hours needed to load `days` Brasília days plus the week before for comparisons. */
export const PANORAMA_HOURS = 14 * 24 + 1;
export { HOUR };
