/**
 * The national map: the same conic equal-area projection that drew the paths
 * in src/content/geo/brasil.json, rebuilt to place points on it.
 */

import { geoConicEqualArea } from "d3-geo";
import geo from "@/content/geo/brasil.json";

export const BRAZIL = geo as unknown as {
  source: string;
  projection: { parallels: [number, number]; rotate: [number, number]; scale: number; translate: [number, number] };
  viewBox: [number, number, number, number];
  country: string;
  ufs: { uf: string; d: string }[];
  biomes: { slug: string; d: string }[];
};

export const brazilProjection = geoConicEqualArea()
  .parallels(BRAZIL.projection.parallels)
  .rotate(BRAZIL.projection.rotate)
  .scale(BRAZIL.projection.scale)
  .translate(BRAZIL.projection.translate);

export function project(lon: number, lat: number): [number, number] | null {
  return brazilProjection([lon, lat]);
}
