"use client";

import { useMemo } from "react";
import { geoConicEqualArea, geoPath } from "d3-geo";

/** The municipality's official outline (IBGE), in an equal-area projection fitted to it. */
export function Outline({ shape, name }: { shape: GeoJSON.Geometry; name: string }) {
  const d = useMemo(() => {
    const feature = { type: "Feature", properties: {}, geometry: shape } as GeoJSON.Feature;
    const [[w, s], [e, n]] = geoPath().bounds(feature) as [[number, number], [number, number]];
    const proj = geoConicEqualArea()
      .parallels([s, n])
      .rotate([-(w + e) / 2, 0])
      .fitExtent(
        [
          [12, 12],
          [308, 308],
        ],
        feature,
      );
    return geoPath(proj)(feature) ?? "";
  }, [shape]);
  return (
    <svg viewBox="0 0 320 320" role="img" aria-label={`Limite oficial de ${name}, segundo o IBGE`} className="h-auto w-full">
      <defs>
        <pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="6" stroke="var(--musgo)" strokeOpacity="0.35" strokeWidth="1.2" />
        </pattern>
      </defs>
      <path d={d} fill="url(#hatch)" stroke="var(--folha)" strokeWidth={1.6} strokeLinejoin="round" />
    </svg>
  );
}
