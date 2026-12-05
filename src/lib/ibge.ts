/**
 * Municipalities: a static index (public/data/municipios.json, built by
 * scripts/fetch-data.mjs) for search, plus IBGE's malhas API for the official
 * area, centroid, bounding box and outline of one municipality.
 */

import { fetchJSON } from "./http.ts";
import { fold } from "./format.ts";

export interface Municipio {
  id: number;
  nome: string;
  uf: string;
}

let index: Promise<Municipio[]> | null = null;

export function loadMunicipios(): Promise<Municipio[]> {
  index ??= fetch("/data/municipios.json")
    .then((r) => {
      if (!r.ok) throw new Error("Índice de municípios indisponível");
      return r.json() as Promise<[number, string, string][]>;
    })
    .then((rows) => rows.map(([id, nome, uf]) => ({ id, nome, uf })))
    .catch((err) => {
      index = null;
      throw err;
    });
  return index;
}

/**
 * Accent-blind search by name, with an optional UF ("campinas sp", "são josé, sc").
 * Prefix matches first, then word starts, then contains; homonyms keep the UF.
 */
export function searchMunicipios(all: Municipio[], query: string, limit = 12): Municipio[] {
  const q = fold(query).replace(/[,/-]/g, " ").trim();
  if (!q) return [];
  const parts = q.split(/\s+/);
  const last = parts.at(-1)!;
  const uf = parts.length > 1 && last.length === 2 && all.some((m) => m.uf.toLowerCase() === last) ? last : null;
  const name = (uf ? parts.slice(0, -1) : parts).join(" ");
  if (/^\d{7}$/.test(q)) return all.filter((m) => String(m.id) === q);
  const scored: [number, Municipio][] = [];
  for (const m of all) {
    if (uf && m.uf.toLowerCase() !== uf) continue;
    const n = fold(m.nome);
    let s = -1;
    if (n === name) s = 0;
    else if (n.startsWith(name)) s = 1;
    else if (n.includes(" " + name)) s = 2;
    else if (n.includes(name)) s = 3;
    if (s >= 0) scored.push([s * 1000 + n.length, m]);
  }
  return scored.sort((a, b) => a[0] - b[0]).slice(0, limit).map(([, m]) => m);
}

export interface MunicipioMeta {
  id: number;
  centroid: { lat: number; lon: number };
  /** [west, south, east, north] */
  bbox: [number, number, number, number];
  areaKm2: number;
}

interface RawMeta {
  id: string;
  centroide: { longitude: number; latitude: number };
  "regiao-limitrofe": { longitude: number; latitude: number }[];
  area: { dimensao: string };
}

export async function municipioMeta(id: number, signal?: AbortSignal): Promise<MunicipioMeta> {
  const raw = await fetchJSON<RawMeta[]>(`https://servicodados.ibge.gov.br/api/v3/malhas/municipios/${id}/metadados`, { signal });
  const m = raw[0];
  if (!m) throw new Error("Município sem metadados no IBGE");
  const [a, b] = m["regiao-limitrofe"];
  return {
    id,
    centroid: { lat: m.centroide.latitude, lon: m.centroide.longitude },
    bbox: [Math.min(a.longitude, b.longitude), Math.min(a.latitude, b.latitude), Math.max(a.longitude, b.longitude), Math.max(a.latitude, b.latitude)],
    areaKm2: Number(m.area.dimensao),
  };
}

export async function municipioShape(id: number, signal?: AbortSignal): Promise<GeoJSON.Geometry> {
  const fc = await fetchJSON<GeoJSON.FeatureCollection>(
    `https://servicodados.ibge.gov.br/api/v3/malhas/municipios/${id}?formato=application/vnd.geo%2Bjson&qualidade=intermediaria`,
    { signal },
  );
  const g = fc.features[0]?.geometry;
  if (!g) throw new Error("Limite do município indisponível");
  return g;
}

export function municipioLabel(m: Municipio) {
  return `${m.nome} (${m.uf})`;
}
