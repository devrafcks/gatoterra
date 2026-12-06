/**
 * MODIS MOD13Q1 NDVI (250 m, 16-day composites) from the ORNL DAAC web
 * service, which allows browser requests. One dry-season composite per year,
 * in a 5 × 5 km window, so clouds are rarer and years are comparable.
 */

import { SourceError } from "./http.ts";

const API = "https://modis.ornl.gov/rst/api/v1/MOD13Q1/subset";
/** Day of year of the composite: late July, the dry season in most of Brazil. */
const DOY = 209;
const FILL = -3000;

export interface NdviYear {
  year: number;
  date: string;
  /** Mean NDVI of valid pixels, -1 to 1. */
  mean: number | null;
  /** Share of valid pixels with NDVI ≥ 0.8 (dense green canopy). */
  dense: number | null;
  /** Pixel values, row-major, null for fill. */
  grid: (number | null)[];
  size: number;
}

export function ndviYears(last = new Date().getUTCFullYear() - 1) {
  const ys: number[] = [];
  for (let y = 2000; y <= last; y += 2) ys.push(y);
  if (ys.at(-1) !== last) ys.push(last);
  return ys;
}

export async function loadNdviYear(lat: number, lon: number, year: number, signal?: AbortSignal): Promise<NdviYear> {
  const q = new URLSearchParams({
    latitude: lat.toFixed(4),
    longitude: lon.toFixed(4),
    band: "250m_16_days_NDVI",
    startDate: `A${year}${DOY}`,
    endDate: `A${year}${DOY + 15}`,
    kmAboveBelow: "2",
    kmLeftRight: "2",
  });
  const res = await fetch(`${API}?${q}`, { signal, headers: { Accept: "application/json" } });
  if (!res.ok) throw new SourceError("network", `O serviço MODIS respondeu ${res.status}`, res.status);
  const json = (await res.json()) as { nrows: number; scale: string; subset: { calendar_date: string; data: number[] }[] };
  const sub = json.subset?.[0];
  if (!sub) throw new SourceError("format", `Sem imagem MODIS para ${year}.`);
  const scale = Number(json.scale) || 0.0001;
  const grid = sub.data.map((v) => (v === FILL || v < -2000 ? null : v * scale));
  const valid = grid.filter((v): v is number => v !== null);
  return {
    year,
    date: sub.calendar_date,
    mean: valid.length ? valid.reduce((s, v) => s + v, 0) / valid.length : null,
    dense: valid.length ? valid.filter((v) => v >= 0.8).length / valid.length : null,
    grid,
    size: json.nrows,
  };
}

/** Runs `fn` over items with at most `n` in flight, reporting each result as it lands. */
export async function pool<T, R>(items: T[], n: number, fn: (x: T) => Promise<R>, each: (x: T, r: R | Error) => void) {
  let i = 0;
  const worker = async () => {
    while (i < items.length) {
      const x = items[i++];
      try {
        each(x, await fn(x));
      } catch (err) {
        if ((err as Error).name === "AbortError") return;
        each(x, err as Error);
      }
    }
  };
  await Promise.all(Array.from({ length: Math.min(n, items.length) }, worker));
}
