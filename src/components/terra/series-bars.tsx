"use client";

import { useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import { fmt } from "@/lib/format";
import { cn } from "@/lib/utils";

export interface SeriesItem {
  key: string;
  /** Short axis label. */
  label: string;
  /** Full label for the readout and screen readers. */
  long?: string;
  value: number | null;
  note?: string;
}

/**
 * Bars with a lens that follows the pointer or keyboard focus. A null value is
 * a hatched gap, never a zero. Below the chart, a real table for screen
 * readers and for copying.
 */
export function SeriesBars({
  items,
  unit,
  format = fmt,
  tone = "var(--floresta)",
  focusTone = "var(--brasa)",
  height = "h-56",
  every = 1,
  initial,
  caption,
  floor,
}: {
  items: SeriesItem[];
  unit: string;
  format?: (n: number) => string;
  tone?: string;
  focusTone?: string;
  height?: string;
  /** Show every nth axis label. */
  every?: number;
  initial?: number;
  caption: string;
  /** Axis floor, for series that vary in a narrow band; said under the chart. */
  floor?: number;
}) {
  const max = Math.max(1e-9, ...items.map((d) => d.value ?? 0));
  const base = floor ?? 0;
  const start = initial ?? items.length - 1;
  const [sel, setSel] = useState(start);
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { once: true, margin: "-30px" });
  const d = items[sel];
  return (
    <figure>
      <div className="flex items-baseline justify-between gap-4">
        <p className="text-sm text-muted-foreground">
          <span className="font-bold text-foreground">{d?.long ?? d?.label}</span>
          {d?.note && <> · {d.note}</>}
        </p>
        <p className="text-2xl tabular">
          {d?.value === null || d === undefined ? (
            <span className="text-base text-muted-foreground">sem dado</span>
          ) : (
            <>
              {format(d.value)} <span className="text-sm text-muted-foreground">{unit}</span>
            </>
          )}
        </p>
      </div>
      <div ref={ref} className={cn("relative mt-4 flex items-end gap-[2px] sm:gap-1", height)} onMouseLeave={() => setSel(start)}>
        {items.map((it, i) => {
          const h = it.value === null ? 100 : Math.max(1.5, ((it.value - base) / Math.max(1e-9, max - base)) * 100);
          return (
            <button
              key={it.key}
              type="button"
              tabIndex={i === sel ? 0 : -1}
              onMouseEnter={() => setSel(i)}
              onFocus={() => setSel(i)}
              onKeyDown={(e) => {
                const next = e.key === "ArrowRight" ? i + 1 : e.key === "ArrowLeft" ? i - 1 : e.key === "Home" ? 0 : e.key === "End" ? items.length - 1 : -1;
                if (next >= 0 && next < items.length) {
                  e.preventDefault();
                  setSel(next);
                  (e.currentTarget.parentElement?.children[next] as HTMLElement | undefined)?.focus();
                }
              }}
              aria-label={`${it.long ?? it.label}: ${it.value === null ? "sem dado" : `${format(it.value)} ${unit}`}`}
              className="relative flex h-full min-w-0 flex-1 items-end rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {sel === i && <motion.span layoutId={`lens-${caption}`} className="absolute -inset-x-px inset-y-0 rounded-md bg-floresta/[0.06]" transition={{ type: "spring", stiffness: 420, damping: 36 }} />}
              <motion.span
                className={cn("relative block w-full rounded-[4px]", it.value === null && "hatch")}
                style={it.value === null ? undefined : { background: sel === i ? focusTone : tone, opacity: sel === i ? 1 : 0.78 }}
                initial={{ height: 0 }}
                animate={seen ? { height: `${h}%` } : undefined}
                transition={{ duration: 0.8, delay: Math.min(0.6, i * 0.02), ease: [0.16, 1, 0.3, 1] }}
              />
            </button>
          );
        })}
      </div>
      <div className="mt-2 flex gap-[2px] text-[0.68rem] text-muted-foreground tabular sm:gap-1" aria-hidden>
        {items.map((it, i) => (
          <span key={it.key} className="min-w-0 flex-1 text-center">
            {i % every === (items.length - 1) % every ? it.label : ""}
          </span>
        ))}
      </div>
      {floor !== undefined && <p className="mt-2 text-[0.72rem] text-muted-foreground">O eixo começa em {format(floor)}, para mostrar diferenças pequenas.</p>}
      <details className="mt-3 text-sm">
        <summary className="cursor-pointer text-muted-foreground hover:text-foreground">Ver os números em tabela</summary>
        <table className="mt-2 w-full max-w-md text-left text-sm">
          <caption className="sr-only">{caption}</caption>
          <thead>
            <tr className="border-b border-border text-muted-foreground">
              <th scope="col" className="py-1 font-normal">Período</th>
              <th scope="col" className="py-1 text-right font-normal">{unit}</th>
            </tr>
          </thead>
          <tbody>
            {items.map((it) => (
              <tr key={it.key} className="border-b border-border/60">
                <th scope="row" className="py-1 font-normal">{it.long ?? it.label}</th>
                <td className="py-1 text-right tabular">{it.value === null ? "sem dado" : format(it.value)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  );
}
