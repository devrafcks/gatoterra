import { ArrowUpRight, CircleDashed, CircleDot, Clock, CircleSlash } from "lucide-react";
import { source } from "@/content/sources";
import type { Quality } from "@/content/indicators";
import { cn } from "@/lib/utils";

const QUALITY: Record<Quality, { label: string; icon: typeof CircleDot }> = {
  observed: { label: "Observado", icon: CircleDot },
  estimated: { label: "Estimativa", icon: CircleDashed },
  missing: { label: "Não disponível", icon: CircleSlash },
  stale: { label: "Desatualizado", icon: Clock },
};

/** Never colour alone: every state has an icon and a word. */
export function QualityTag({ quality, className }: { quality: Quality; className?: string }) {
  const q = QUALITY[quality];
  return (
    <span
      className={cn(
        "meta inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[0.62rem]",
        quality === "observed" && "border-folha/30 text-folha",
        quality === "estimated" && "border-dashed border-cinza/50 text-cinza",
        quality === "missing" && "border-border text-muted-foreground",
        quality === "stale" && "border-brasa/40 text-brasa",
        className,
      )}
    >
      <q.icon className="size-3" aria-hidden />
      {q.label}
    </span>
  );
}

/** "FONTE · PERÍODO · UNIDADE", linking to the original. */
export function SourceLine({
  sourceId,
  period,
  unit,
  url,
  extra,
  className,
}: {
  sourceId: string;
  period?: string;
  unit?: string;
  url?: string;
  extra?: string;
  className?: string;
}) {
  const s = source(sourceId);
  return (
    <p className={cn("meta text-muted-foreground", className)}>
      <a href={url ?? s.url} target="_blank" rel="noopener noreferrer" className="link inline-flex items-center gap-0.5 text-floresta/90 hover:text-floresta">
        {s.institution} · {s.product.split(" · ")[0]}
        <ArrowUpRight className="size-3" aria-hidden />
      </a>
      {period && <> · {period}</>}
      {unit && <> · {unit}</>}
      {extra && <> · {extra}</>}
    </p>
  );
}
