/**
 * Florestas fragmentadas: the PRODES map of a municipality, rendered by the
 * TerraBrasilis WMS in flat classification colours, then read pixel by pixel
 * in the browser to count vegetation patches and edges.
 *
 * Colours: native vegetation (inside the biome, not mapped as deforested)
 * #00FF00, deforestation (accumulated, yearly, residual) #FF0000, water
 * #0000FF, natural non-forest (Amazon only) #808080. Transparent = outside.
 */

import { BRAZIL, project } from "./geo.ts";

export const TB_OWS = "https://terrabrasilis.dpi.inpe.br/geoserver/ows";

type BiomeSlug = "amazonia" | "cerrado" | "caatinga" | "mata-atlantica" | "pantanal" | "pampa";

const LAYERS: Record<BiomeSlug, { ws: string; acc: string; yearly: string; residual: string; water: string; noForest?: string }> = {
  amazonia: { ws: "prodes-amazon-nb", acc: "accumulated_deforestation_2007_biome", yearly: "yearly_deforestation_biome", residual: "residual_biome", water: "hydrography_biome", noForest: "no_forest_biome" },
  cerrado: { ws: "prodes-cerrado-nb", acc: "accumulated_deforestation_2000", yearly: "yearly_deforestation", residual: "residual", water: "hydrography" },
  caatinga: { ws: "prodes-caatinga-nb", acc: "accumulated_deforestation_2000", yearly: "yearly_deforestation", residual: "residual", water: "hydrography" },
  "mata-atlantica": { ws: "prodes-mata-atlantica-nb", acc: "accumulated_deforestation_2000", yearly: "yearly_deforestation", residual: "residual", water: "hydrography" },
  pantanal: { ws: "prodes-pantanal-nb", acc: "accumulated_deforestation_2000", yearly: "yearly_deforestation", residual: "residual", water: "hydrography" },
  pampa: { ws: "prodes-pampa-nb", acc: "accumulated_deforestation_2000", yearly: "yearly_deforestation", residual: "residual", water: "hydrography" },
};

/** Biomes touching a bounding box, tested against the site's own biome outlines. */
export function biomesIn(bbox: [number, number, number, number]): BiomeSlug[] {
  if (typeof Path2D === "undefined" || typeof document === "undefined") return ["amazonia"];
  const ctx = document.createElement("canvas").getContext("2d")!;
  const [w, s, e, n] = bbox;
  const pts: [number, number][] = [];
  for (let i = 0; i <= 4; i++) for (let j = 0; j <= 4; j++) pts.push([w + ((e - w) * i) / 4, s + ((n - s) * j) / 4]);
  const found = new Set<BiomeSlug>();
  for (const b of BRAZIL.biomes as { slug: BiomeSlug; d: string }[]) {
    const path = new Path2D(b.d);
    for (const [lon, lat] of pts) {
      const p = project(lon, lat);
      if (p && ctx.isPointInPath(path, p[0], p[1])) {
        found.add(b.slug);
        break;
      }
    }
  }
  return found.size ? [...found] : ["amazonia"];
}

export function forestMapUrl(bbox: [number, number, number, number], biomes: BiomeSlug[], width: number, height: number) {
  const poly = (name: string, fill: string) =>
    `<NamedLayer><Name>${name}</Name><UserStyle><FeatureTypeStyle><Rule><PolygonSymbolizer><Fill><CssParameter name="fill">${fill}</CssParameter></Fill></PolygonSymbolizer></Rule></FeatureTypeStyle></UserStyle></NamedLayer>`;
  const layers: [string, string][] = [["prodes-brasil-nb:biomas_brasil", "#00FF00"]];
  for (const b of biomes) {
    const l = LAYERS[b];
    if (l.noForest) layers.push([`${l.ws}:${l.noForest}`, "#808080"]);
    layers.push([`${l.ws}:${l.acc}`, "#FF0000"], [`${l.ws}:${l.yearly}`, "#FF0000"], [`${l.ws}:${l.residual}`, "#FF0000"], [`${l.ws}:${l.water}`, "#0000FF"]);
  }
  const sld = `<StyledLayerDescriptor version="1.0.0" xmlns="http://www.opengis.net/sld" xmlns:ogc="http://www.opengis.net/ogc">${layers.map(([n, f]) => poly(n, f)).join("")}</StyledLayerDescriptor>`;
  const q = new URLSearchParams({
    service: "WMS",
    version: "1.1.1",
    request: "GetMap",
    layers: layers.map((l) => l[0]).join(","),
    styles: layers.map(() => "").join(","),
    bbox: bbox.join(","),
    width: String(width),
    height: String(height),
    srs: "EPSG:4326",
    format: "image/png",
    transparent: "true",
    format_options: "antialiasing:none",
    SLD_BODY: sld,
  });
  return `${TB_OWS}?${q}`;
}

/** Image size for a bbox: up to `max` px on the long side, square-ish pixels on the ground. */
export function frameFor(bbox: [number, number, number, number], max = 900) {
  const [w, s, e, n] = bbox;
  const k = Math.cos((((s + n) / 2) * Math.PI) / 180);
  const gw = (e - w) * k;
  const gh = n - s;
  const width = gw >= gh ? max : Math.max(120, Math.round((max * gw) / gh));
  const height = gh > gw ? max : Math.max(120, Math.round((max * gh) / gw));
  const pixelM = ((e - w) * k * 111_320) / width;
  return { width, height, pixelM };
}

export const CLS = { outside: 0, veg: 1, loss: 2, water: 3, nonForest: 4 } as const;

/** Classify RGBA pixels; `mask` (alpha > 0) marks pixels inside the municipality. */
export function classify(rgba: Uint8ClampedArray, mask: Uint8ClampedArray) {
  const n = rgba.length / 4;
  const out = new Uint8Array(n);
  for (let i = 0; i < n; i++) {
    if (mask[i * 4 + 3] < 128 || rgba[i * 4 + 3] < 128) continue;
    const r = rgba[i * 4], g = rgba[i * 4 + 1], b = rgba[i * 4 + 2];
    if (g > 200 && r < 60 && b < 60) out[i] = CLS.veg;
    else if (r > 200 && g < 60 && b < 60) out[i] = CLS.loss;
    else if (b > 200 && r < 60 && g < 60) out[i] = CLS.water;
    else if (Math.abs(r - 128) < 20 && Math.abs(g - 128) < 20 && Math.abs(b - 128) < 20) out[i] = CLS.nonForest;
  }
  return out;
}

export interface FragmentStats {
  inside: number;
  veg: number;
  loss: number;
  water: number;
  nonForest: number;
  patches: number;
  largest: number;
  edge: number;
  /** Patch id per pixel (0 = none) and size per id. */
  label: Int32Array;
  sizes: number[];
}

/** 8-connected vegetation patches, edge pixels (any 4-neighbour not vegetation). */
export function fragments(cls: Uint8Array, width: number, height: number): FragmentStats {
  const n = width * height;
  const label = new Int32Array(n);
  const sizes: number[] = [0];
  const stack = new Int32Array(n);
  let inside = 0, veg = 0, loss = 0, water = 0, nonForest = 0, edge = 0;
  for (let i = 0; i < n; i++) {
    const c = cls[i];
    if (c === CLS.outside) continue;
    inside++;
    if (c === CLS.loss) loss++;
    else if (c === CLS.water) water++;
    else if (c === CLS.nonForest) nonForest++;
    else if (c === CLS.veg) {
      veg++;
      const x = i % width, y = (i / width) | 0;
      if (x === 0 || y === 0 || x === width - 1 || y === height - 1 || cls[i - 1] !== CLS.veg || cls[i + 1] !== CLS.veg || cls[i - width] !== CLS.veg || cls[i + width] !== CLS.veg) edge++;
      if (label[i]) continue;
      const id = sizes.length;
      let top = 0, size = 0;
      stack[top++] = i;
      label[i] = id;
      while (top) {
        const p = stack[--top];
        size++;
        const px = p % width, py = (p / width) | 0;
        for (let dy = -1; dy <= 1; dy++) {
          const yy = py + dy;
          if (yy < 0 || yy >= height) continue;
          for (let dx = -1; dx <= 1; dx++) {
            const xx = px + dx;
            if ((dx === 0 && dy === 0) || xx < 0 || xx >= width) continue;
            const q = yy * width + xx;
            if (cls[q] === CLS.veg && !label[q]) {
              label[q] = id;
              stack[top++] = q;
            }
          }
        }
      }
      sizes.push(size);
    }
  }
  const largest = Math.max(0, ...sizes);
  return { inside, veg, loss, water, nonForest, patches: sizes.length - 1, largest, edge, label, sizes };
}
