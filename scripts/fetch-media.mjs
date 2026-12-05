#!/usr/bin/env node
/**
 * Downloads the before/after snapshots listed in src/content/pairs.ts from
 * NASA GIBS (public domain). 1200 × 900 px JPEG, same box for both dates.
 *
 *   node scripts/fetch-media.mjs
 */
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { GIBS_LAYER, PAIRS, pairImage } from "../src/content/pairs.ts";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

function url(pair, date) {
  const p = new URLSearchParams({
    SERVICE: "WMS", REQUEST: "GetMap", VERSION: "1.1.1", LAYERS: GIBS_LAYER[pair.layer], STYLES: "",
    SRS: "EPSG:4326", BBOX: pair.bbox.join(","), WIDTH: "1200", HEIGHT: "900", FORMAT: "image/jpeg", TIME: date,
  });
  return `https://gibs.earthdata.nasa.gov/wms/epsg4326/best/wms.cgi?${p}`;
}

await mkdir(join(root, "public/media/pares"), { recursive: true });
for (const pair of PAIRS) {
  for (const which of ["before", "after"]) {
    const res = await fetch(url(pair, pair[which]), { signal: AbortSignal.timeout(120_000) });
    const type = res.headers.get("content-type") ?? "";
    if (!res.ok || !type.startsWith("image/jpeg")) throw new Error(`${pair.slug} ${which}: ${res.status} ${type}`);
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length < 20_000) throw new Error(`${pair.slug} ${which}: suspiciously small (${buf.length} B)`);
    await writeFile(join(root, "public", pairImage(pair.slug, which)), buf);
    console.log(pair.slug, which, buf.length);
  }
}
