#!/usr/bin/env node
/**
 * Prepares the static data the site ships with. Run by hand when a source
 * publishes a new version; the output is committed, so the build never
 * depends on these services being up.
 *
 *   npm run data
 *
 * Output
 *   public/data/municipios.json   [[ibge, nome, uf], ...] search index (IBGE localidades)
 *   src/content/geo/brasil.json    projected SVG paths: country, UFs and biomes
 *
 * Sources
 *   IBGE API de localidades e malhas (servicodados.ibge.gov.br)
 *   INPE TerraBrasilis WFS, layer prodes-brasil-nb:biomas_brasil (limites IBGE 2019)
 */
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { geoArea, geoConicEqualArea, geoPath } from "d3-geo";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = (...p) => join(root, ...p);

/** Same projection the client rebuilds in src/lib/geo.ts. */
export const PROJECTION = { parallels: [-2, -22], rotate: [54, 0], width: 1000, height: 1000 };

async function json(url, tries = 3) {
  for (let i = 1; ; i++) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(180_000) });
      if (!res.ok) throw new Error(`${res.status} ${url}`);
      const text = await res.text();
      if (text.trimStart().startsWith("<")) throw new Error(`HTML instead of JSON: ${url}`);
      return JSON.parse(text);
    } catch (err) {
      if (i >= tries) throw err;
      await new Promise((r) => setTimeout(r, 1500 * i));
    }
  }
}

/** Douglas–Peucker on projected rings, then integer-ish rounding. */
function simplify(points, tolerance) {
  if (points.length <= 4) return points;
  const keep = new Uint8Array(points.length);
  keep[0] = keep[points.length - 1] = 1;
  const stack = [[0, points.length - 1]];
  while (stack.length) {
    const [a, b] = stack.pop();
    const [ax, ay] = points[a];
    const [bx, by] = points[b];
    const dx = bx - ax;
    const dy = by - ay;
    const len = Math.hypot(dx, dy) || 1;
    let max = 0;
    let idx = -1;
    for (let i = a + 1; i < b; i++) {
      const [px, py] = points[i];
      const d = Math.abs(dy * px - dx * py + bx * ay - by * ax) / len;
      if (d > max) {
        max = d;
        idx = i;
      }
    }
    if (max > tolerance && idx > 0) {
      keep[idx] = 1;
      stack.push([a, idx], [idx, b]);
    }
  }
  return points.filter((_, i) => keep[i]);
}

function pathFor(geometry, projection, tolerance) {
  const polys = geometry.type === "Polygon" ? [geometry.coordinates] : geometry.coordinates;
  let d = "";
  for (const poly of polys) {
    for (const ring of poly) {
      const projected = ring.map((c) => projection(c)).filter(Boolean);
      // A closed ring starts and ends on the same point, which DP cannot use as a baseline: split it in two.
      const mid = Math.floor(projected.length / 2);
      const simple = [...simplify(projected.slice(0, mid + 1), tolerance).slice(0, -1), ...simplify(projected.slice(mid), tolerance)];
      if (simple.length < 4) continue;
      // Drop slivers smaller than a couple of pixels.
      const xs = simple.map((p) => p[0]);
      const ys = simple.map((p) => p[1]);
      if (Math.max(...xs) - Math.min(...xs) < 2 && Math.max(...ys) - Math.min(...ys) < 2) continue;
      d += "M" + simple.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L") + "Z";
    }
  }
  return d;
}

/** d3 treats rings as spherical: GeoJSON from IBGE/INPE winds the other way, which d3 reads as "the whole globe minus Brazil". */
function rewind(fc) {
  for (const f of fc.features) {
    const g = f.geometry;
    const polys = g.type === "Polygon" ? [g.coordinates] : g.coordinates;
    for (const poly of polys) {
      for (let i = 0; i < poly.length; i++) {
        const ring = { type: "Polygon", coordinates: [poly[i]] };
        const big = geoArea(ring) > 2 * Math.PI;
        // Exterior rings must be small (clockwise); holes must be big.
        if (i === 0 ? big : !big) poly[i] = poly[i].slice().reverse();
      }
    }
  }
  return fc;
}

const SLUG = {
  "Amazônia": "amazonia",
  Caatinga: "caatinga",
  Cerrado: "cerrado",
  "Mata Atlântica": "mata-atlantica",
  Pampa: "pampa",
  Pantanal: "pantanal",
};

async function main() {
  const estados = await json("https://servicodados.ibge.gov.br/api/v1/localidades/estados");
  const ufById = Object.fromEntries(estados.map((e) => [String(e.id), e.sigla]));

  const municipios = await json("https://servicodados.ibge.gov.br/api/v1/localidades/municipios?view=nivelado");
  const index = municipios
    .map((m) => [m["municipio-id"], m["municipio-nome"], m["UF-sigla"]])
    .sort((a, b) => a[1].localeCompare(b[1], "pt-BR"));
  if (index.length < 5500) throw new Error(`Only ${index.length} municípios: refusing to overwrite`);
  await mkdir(out("public/data"), { recursive: true });
  await writeFile(out("public/data/municipios.json"), JSON.stringify(index));
  console.log("municipios", index.length);

  const ufs = rewind(await json(
    "https://servicodados.ibge.gov.br/api/v3/malhas/paises/BR?formato=application/vnd.geo%2Bjson&qualidade=minima&intrarregiao=UF",
  ));
  const projection = geoConicEqualArea()
    .parallels(PROJECTION.parallels)
    .rotate(PROJECTION.rotate)
    .fitSize([PROJECTION.width, PROJECTION.height], ufs);
  const country = rewind(await json("https://servicodados.ibge.gov.br/api/v3/malhas/paises/BR?formato=application/vnd.geo%2Bjson&qualidade=minima"));

  const { readFile } = await import("node:fs/promises");
  const biomesFile = process.env.BIOMES_FILE;
  const biomes = biomesFile
    ? JSON.parse(await readFile(biomesFile, "utf8"))
    : await json(
        "https://terrabrasilis.dpi.inpe.br/geoserver/prodes-brasil-nb/ows?service=WFS&version=1.0.0&request=GetFeature&typeName=prodes-brasil-nb:biomas_brasil&outputFormat=application/json&srsName=EPSG:4326",
      );

  rewind(biomes);
  const bounds = geoPath(projection).bounds(ufs);
  const geo = {
    source: "IBGE malhas (qualidade mínima) e limites de biomas IBGE 2019 via INPE TerraBrasilis",
    projection: { ...PROJECTION, scale: projection.scale(), translate: projection.translate() },
    viewBox: [Math.floor(bounds[0][0]), Math.floor(bounds[0][1]), Math.ceil(bounds[1][0] - bounds[0][0]), Math.ceil(bounds[1][1] - bounds[0][1])],
    country: pathFor(country.features[0].geometry, projection, 0.6),
    ufs: ufs.features.map((f) => ({ uf: ufById[f.properties.codarea], d: pathFor(f.geometry, projection, 1.1) })),
    biomes: biomes.features.map((f) => ({ slug: SLUG[f.properties.bioma], d: pathFor(f.geometry, projection, 1.6) })),
  };
  if (geo.ufs.length !== 27 || geo.biomes.length !== 6 || geo.biomes.some((b) => !b.slug)) throw new Error("Unexpected geometry");
  await mkdir(out("src/content/geo"), { recursive: true });
  await writeFile(out("src/content/geo/brasil.json"), JSON.stringify(geo));
  console.log("geo", JSON.stringify(geo).length, "bytes");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
