/**
 * GBIF: the most recorded species inside a bounding box, with a Portuguese
 * name when GBIF has one and one openly licensed photo (CC0 or CC BY). The
 * site never shows where a record was made.
 */

import { fetchJSON, qs } from "./http.ts";

export const GROUPS = [
  { id: "todos", label: "Todos", taxonKey: undefined },
  { id: "aves", label: "Aves", taxonKey: 212 },
  { id: "plantas", label: "Plantas", taxonKey: 6 },
  { id: "mamiferos", label: "Mamíferos", taxonKey: 359 },
  { id: "anfibios", label: "Anfíbios", taxonKey: 131 },
  { id: "insetos", label: "Insetos", taxonKey: 216 },
] as const;
export type GroupId = (typeof GROUPS)[number]["id"];

export interface Species {
  key: number;
  scientific: string;
  common: string | null;
  group: string;
  family: string | null;
  records: number;
  photo: { url: string; credit: string; license: string; licenseUrl: string; page: string | null } | null;
}

export interface SpeciesResult {
  total: number;
  species: Species[];
  fetchedAt: number;
}

interface Facet {
  count: number;
  facets: { counts: { name: string; count: number }[] }[];
}
interface Taxon {
  key: number;
  canonicalName?: string;
  scientificName: string;
  class?: string;
  kingdom?: string;
  family?: string;
}
interface Vernacular {
  results: { vernacularName: string; language?: string }[];
}
interface Occ {
  results: { media?: { type?: string; identifier?: string; references?: string; creator?: string; rightsHolder?: string; license?: string }[]; rightsHolder?: string; recordedBy?: string }[];
}

const API = "https://api.gbif.org/v1";

function licenseName(url = "") {
  if (/publicdomain|cc0/i.test(url)) return "CC0";
  if (/by\/4/i.test(url)) return "CC BY 4.0";
  if (/by\//i.test(url)) return "CC BY";
  return null;
}

function smaller(url: string) {
  return url.replace(/\/original\.(jpe?g|png)$/i, "/medium.$1");
}

async function pool<T, R>(items: T[], n: number, fn: (x: T) => Promise<R>) {
  const out: R[] = new Array(items.length);
  let i = 0;
  await Promise.all(
    Array.from({ length: n }, async () => {
      while (i < items.length) {
        const k = i++;
        out[k] = await fn(items[k]);
      }
    }),
  );
  return out;
}

export async function loadSpecies(bbox: [number, number, number, number], group: GroupId, signal?: AbortSignal, limit = 12): Promise<SpeciesResult> {
  const [w, s, e, n] = bbox;
  const taxonKey = GROUPS.find((g) => g.id === group)?.taxonKey;
  const area = { decimalLatitude: `${s},${n}`, decimalLongitude: `${w},${e}` };
  const facet = await fetchJSON<Facet>(
    `${API}/occurrence/search?${qs({ ...area, taxonKey, occurrenceStatus: "PRESENT", facet: "speciesKey", facetLimit: limit, limit: 0 })}`,
    { signal },
  );
  const counts = facet.facets[0]?.counts ?? [];
  const species = await pool(counts, 4, async ({ name, count }) => {
    const key = Number(name);
    const [taxon, names, occ] = await Promise.all([
      fetchJSON<Taxon>(`${API}/species/${key}`, { signal }),
      fetchJSON<Vernacular>(`${API}/species/${key}/vernacularNames?limit=200`, { signal }).catch(() => ({ results: [] })),
      fetchJSON<Occ>(`${API}/occurrence/search?speciesKey=${key}&mediaType=StillImage&country=BR&limit=3&license=CC0_1_0&license=CC_BY_4_0`, { signal }).catch(() => ({ results: [] })),
    ]);
    const pt = names.results.find((v) => v.language === "por")?.vernacularName ?? null;
    let photo: Species["photo"] = null;
    for (const r of occ.results) {
      const m = r.media?.find((x) => x.type === "StillImage" && x.identifier && licenseName(x.license));
      if (m) {
        photo = {
          url: smaller(m.identifier!),
          credit: m.rightsHolder ?? m.creator ?? r.rightsHolder ?? r.recordedBy ?? "autor não informado",
          license: licenseName(m.license)!,
          licenseUrl: m.license!,
          page: m.references ?? null,
        };
        break;
      }
    }
    return {
      key,
      scientific: taxon.canonicalName ?? taxon.scientificName,
      common: pt ? pt[0].toUpperCase() + pt.slice(1) : null,
      group: taxon.class ?? taxon.kingdom ?? "",
      family: taxon.family ?? null,
      records: count,
      photo,
    } satisfies Species;
  });
  return { total: facet.count, species, fetchedAt: Date.now() };
}
