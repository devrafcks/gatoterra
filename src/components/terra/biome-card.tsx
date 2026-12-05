import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { BRAZIL_BIOME_AREA_KM2, type Biome } from "@/content/biomes";
import { BRAZIL } from "@/lib/geo";
import { fmt, fmtPct } from "@/lib/format";
import { proportion } from "@/lib/units";

/**
 * A biome as a specimen card: its own colour field with a pixel grain, the
 * country drawn in paper with the biome lit, the share of Brazil as a bar.
 */
export function BiomeCard({ b }: { b: Biome }) {
  const [x, y, w, h] = BRAZIL.viewBox;
  const d = BRAZIL.biomes.find((g) => g.slug === b.slug)?.d;
  const share = proportion(b.areaKm2, BRAZIL_BIOME_AREA_KM2) ?? 0;
  return (
    <Link href={`/territorios/biomas/${b.slug}/`} className="group flex h-full flex-col overflow-hidden rounded-[1.4rem] border border-border bg-card transition-transform duration-500 ease-(--ease-out-expo) hover:-translate-y-1">
      <div
        className="relative flex h-44 items-center justify-end overflow-hidden px-4"
        style={{
          backgroundColor: b.tint,
          backgroundImage: "radial-gradient(rgb(255 255 255 / 0.13) 1px, transparent 1.2px), linear-gradient(160deg, rgb(255 255 255 / 0.12), rgb(0 0 0 / 0.28))",
          backgroundSize: "9px 9px, 100% 100%",
        }}
      >
        <span className="meta absolute top-4 left-5 text-papel/85">{fmtPct(share)} do Brasil</span>
        <svg viewBox={`${x - 6} ${y - 6} ${w + 12} ${h + 12}`} className="h-[120%] w-auto translate-y-3 drop-shadow-[0_8px_14px_rgb(0_0_0/0.25)] transition-transform duration-700 ease-(--ease-out-expo) group-hover:-rotate-3 group-hover:scale-105" aria-hidden>
          <path d={BRAZIL.country} fill="rgb(242 243 233 / 0.28)" stroke="rgb(242 243 233 / 0.6)" strokeWidth={2} />
          {d && <path d={d} fill="#f2f3e9" />}
        </svg>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <span className="display text-[2.1rem]">{b.name}</span>
        <span className="mt-1 text-muted-foreground">{b.epithet}</span>
        <span className="mt-5 block h-1.5 overflow-hidden rounded-full bg-muted" aria-hidden>
          <span className="block h-full rounded-full" style={{ width: `${Math.max(share, 1.5)}%`, background: b.tint }} />
        </span>
        <span className="meta mt-auto flex items-center justify-between pt-4 text-muted-foreground tabular">
          {fmt(b.areaKm2)} km²
          <ArrowRight className="size-4 text-folha transition-transform group-hover:translate-x-1" aria-hidden />
        </span>
      </div>
    </Link>
  );
}
