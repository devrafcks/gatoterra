"use client";

import { useMemo } from "react";
import type { Focus } from "@/lib/inpe";
import { project } from "@/lib/geo";

/**
 * Heat detections binned into square cells on the national map: the brand's
 * pixels, carrying real counts. Cell opacity grows with the log of the count;
 * the legend says so. Renders inside <BrazilMap>.
 */
export function FocosGrid({ focos, cell = 9, color = "var(--brasa)" }: { focos: Focus[]; cell?: number; color?: string }) {
  const cells = useMemo(() => {
    const m = new Map<string, { x: number; y: number; n: number }>();
    for (const f of focos) {
      const p = project(f.lon, f.lat);
      if (!p) continue;
      const x = Math.floor(p[0] / cell) * cell;
      const y = Math.floor(p[1] / cell) * cell;
      const k = `${x},${y}`;
      const c = m.get(k);
      if (c) c.n++;
      else m.set(k, { x, y, n: 1 });
    }
    return [...m.values()];
  }, [focos, cell]);
  const max = Math.max(1, ...cells.map((c) => c.n));
  return (
    <g aria-hidden>
      {cells.map((c) => (
        <rect
          key={`${c.x},${c.y}`}
          x={c.x + 0.6}
          y={c.y + 0.6}
          width={cell - 1.2}
          height={cell - 1.2}
          fill={color}
          fillOpacity={0.28 + 0.72 * (Math.log(c.n + 1) / Math.log(max + 1))}
        />
      ))}
    </g>
  );
}

export function FocosGridLegend({ max }: { max: number }) {
  return (
    <div className="meta flex items-center gap-2 text-muted-foreground">
      <span>1</span>
      <span className="flex gap-0.5" aria-hidden>
        {[0.3, 0.5, 0.7, 0.85, 1].map((o) => (
          <span key={o} className="size-3 bg-brasa" style={{ opacity: o }} />
        ))}
      </span>
      <span>{max.toLocaleString("pt-BR")} focos por quadrado (escala logarítmica)</span>
    </div>
  );
}
