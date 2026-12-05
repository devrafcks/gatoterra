import { BRAZIL } from "@/lib/geo";
import { cn } from "@/lib/utils";

/**
 * Brazil, drawn from IBGE (states) and the biome limits, in a conic
 * equal-area projection. Children are SVG overlays in the same coordinates.
 */
export function BrazilMap({
  highlightBiome,
  showBiomes = false,
  biomeTints,
  title,
  className,
  children,
}: {
  highlightBiome?: string;
  showBiomes?: boolean;
  biomeTints?: Record<string, string>;
  title: string;
  className?: string;
  children?: React.ReactNode;
}) {
  const [x, y, w, h] = BRAZIL.viewBox;
  return (
    <svg viewBox={`${x - 6} ${y - 6} ${w + 12} ${h + 12}`} role="img" aria-label={title} className={cn("h-auto w-full", className)}>
      <path d={BRAZIL.country} fill="var(--card)" stroke="var(--input)" strokeWidth={1.2} />
      {(showBiomes || highlightBiome) &&
        BRAZIL.biomes.map((b) => {
          const on = highlightBiome ? b.slug === highlightBiome : true;
          return (
            <path
              key={b.slug}
              d={b.d}
              fill={on ? (biomeTints?.[b.slug] ?? "var(--musgo)") : "transparent"}
              fillOpacity={highlightBiome ? (on ? 0.85 : 0) : 0.55}
              stroke={on ? "var(--floresta)" : "none"}
              strokeWidth={highlightBiome ? 1 : 0.6}
              strokeOpacity={0.5}
            />
          );
        })}
      <g fill="none" stroke="var(--floresta)" strokeOpacity={0.22} strokeWidth={0.7}>
        {BRAZIL.ufs.map((u) => (
          <path key={u.uf} d={u.d} />
        ))}
      </g>
      <path d={BRAZIL.country} fill="none" stroke="var(--floresta)" strokeOpacity={0.55} strokeWidth={1.1} />
      {children}
    </svg>
  );
}
