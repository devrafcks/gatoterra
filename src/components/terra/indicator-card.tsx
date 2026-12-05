import { QualityTag, SourceLine } from "./source-line";
import type { Indicator } from "@/content/indicators";
import { fmt, fmtCompact, fmtDate } from "@/lib/format";
import { cn } from "@/lib/utils";

/** A consolidated figure with its unit, period, source and quality, never a bare counter. */
export function IndicatorCard({ ind, tone = "loss", className }: { ind: Indicator; tone?: "loss" | "fire" | "neutral"; className?: string }) {
  const big = ind.unit === "km2" ? fmt(ind.value) : ind.value >= 1e6 ? fmtCompact(ind.value) : fmt(ind.value);
  return (
    <article className={cn("panel flex flex-col p-5", className)}>
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-[0.95rem] leading-snug font-medium">{ind.label}</h3>
        <QualityTag quality={ind.quality} />
      </div>
      <p className="mt-5 flex items-baseline gap-2">
        <span className={cn("font-serif text-[2.9rem] leading-none tabular", tone === "fire" && "text-brasa", tone === "loss" && "text-floresta")}>{big}</span>
        <span className="meta text-muted-foreground">{ind.unit === "km2" ? "km²" : "hectares"}</span>
      </p>
      <p className="meta mt-1 text-muted-foreground">{ind.period}</p>
      <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{ind.note}</p>
      <SourceLine className="mt-auto pt-5" sourceId={ind.sourceId} url={ind.url} extra={`publicado em ${fmtDate(ind.publishedAt)}`} />
    </article>
  );
}
