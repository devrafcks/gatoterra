"use client";

import { BRAZIL, project } from "@/lib/geo";

/**
 * Which biome contains a point, tested against the simplified national
 * drawing with the browser's own path hit-testing. Good enough to name the
 * biome of a municipality's centre; not a measurement.
 */
export function biomeAt(lon: number, lat: number): string | null {
  const p = project(lon, lat);
  if (!p || typeof document === "undefined") return null;
  const ctx = document.createElement("canvas").getContext("2d");
  if (!ctx) return null;
  for (const b of BRAZIL.biomes) {
    if (ctx.isPointInPath(new Path2D(b.d), p[0], p[1], "evenodd")) return b.slug;
  }
  return null;
}
