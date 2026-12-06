"use client";

import { useEffect, useId, useRef, useState } from "react";
import { animate, motion, useInView, useReducedMotion } from "framer-motion";
import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import type { PanoramaDay } from "@/lib/panorama";
import { fmt, fmtPct } from "@/lib/format";
import { cn } from "@/lib/utils";

const EASE = [0.16, 1, 0.3, 1] as const;
const dayFmt = new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "short", timeZone: "UTC" });
const wkFmt = new Intl.DateTimeFormat("pt-BR", { weekday: "short", timeZone: "UTC" });
export const dayLabel = (key: string) => dayFmt.format(new Date(`${key}T12:00:00Z`)).replace(".", "");
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const weekday = (key: string) => wkFmt.format(new Date(`${key}T12:00:00Z`)).replace(".", "");

/** A number that counts up once it scrolls into view. */
export function CountUp({ value, format = fmt, className }: { value: number; format?: (n: number) => string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const seen = useInView(ref, { once: true, margin: "-40px" });
  const still = useReducedMotion();
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!seen || still) {
      el.textContent = format(value);
      return;
    }
    const c = animate(0, value, { duration: 1.3, ease: EASE, onUpdate: (v) => (el.textContent = format(v)) });
    return () => c.stop();
  }, [seen, still, value, format]);
  return (
    <span ref={ref} className={cn("tabular", className)}>
      {format(value)}
    </span>
  );
}

/** Change against the previous period: icon, sign and words, never colour alone. */
export function Delta({ pct, against, fire = true }: { pct: number | null; against: string; fire?: boolean }) {
  if (pct === null) return <p className="mt-1 text-[0.8rem] text-muted-foreground">Sem comparação: falta um arquivo do período anterior.</p>;
  const up = pct > 0.5;
  const down = pct < -0.5;
  const Icon = up ? ArrowUpRight : down ? ArrowDownRight : Minus;
  const tone = up ? (fire ? "text-brasa" : "text-folha") : down ? (fire ? "text-folha" : "text-brasa") : "text-muted-foreground";
  return (
    <p className="mt-1 flex items-center gap-1 text-[0.8rem] text-muted-foreground">
      <span className={cn("inline-flex items-center gap-0.5 font-bold tabular", tone)}>
        <Icon className="size-3.5" aria-hidden />
        {up ? "+" : ""}
        {fmtPct(pct, 0)}
      </span>
      {against}
    </p>
  );
}

/** Tiny bars; a null value is drawn as a hatched stub. */
export function MiniBars({ values, className, tone = "currentColor" }: { values: (number | null)[]; className?: string; tone?: string }) {
  const id = useId().replace(/:/g, "");
  const ref = useRef<SVGSVGElement>(null);
  const seen = useInView(ref, { once: true });
  const max = Math.max(1, ...values.map((v) => v ?? 0));
  const w = 100 / values.length;
  return (
    <svg ref={ref} viewBox="0 0 100 32" preserveAspectRatio="none" aria-hidden className={cn("h-8 w-full", className)}>
      <defs>
        <pattern id={`h${id}`} width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="1" height="3" fill={tone} opacity="0.35" />
        </pattern>
      </defs>
      {values.map((v, i) => {
        const h = v === null ? 32 : Math.max(1.5, (v / max) * 32);
        return (
          <motion.rect
            key={i}
            x={i * w + w * 0.14}
            width={w * 0.72}
            rx={Math.min(1.6, w * 0.3)}
            fill={v === null ? `url(#h${id})` : tone}
            opacity={v === null ? 1 : 0.35 + 0.65 * (i / Math.max(1, values.length - 1))}
            initial={{ y: 32, height: 0 }}
            animate={seen ? { y: 32 - h, height: h } : undefined}
            transition={{ duration: 0.7, delay: i * 0.03, ease: EASE }}
          />
        );
      })}
    </svg>
  );
}

/** A progress ring, 0–1. */
export function Ring({ value, size = 64, stroke = 7, tone = "currentColor", children }: { value: number; size?: number; stroke?: number; tone?: string; children?: React.ReactNode }) {
  const r = (size - stroke) / 2;
  return (
    <div className="relative grid shrink-0 place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={tone} strokeOpacity="0.16" strokeWidth={stroke} />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={tone}
          strokeWidth={stroke}
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          whileInView={{ pathLength: Math.max(0.005, Math.min(1, value)) }}
          viewport={{ once: true }}
          transition={{ duration: 1.2, ease: EASE }}
        />
      </svg>
      {children && <span className="absolute text-[0.72rem] font-bold tabular">{children}</span>}
    </div>
  );
}

/** Semi-circular gauge for a dark tile. */
export function Gauge({ value, tone = "var(--broto)" }: { value: number; tone?: string }) {
  const v = Math.max(0, Math.min(1, value));
  const ticks = Array.from({ length: 31 }, (_, i) => i / 30);
  return (
    <svg viewBox="0 0 200 112" aria-hidden className="w-full max-w-[15rem]">
      {ticks.map((t) => {
        const a = Math.PI * (1 - t);
        const on = t <= v;
        return (
          <motion.line
            key={t}
            x1={100 + Math.cos(a) * 74}
            y1={104 - Math.sin(a) * 74}
            x2={100 + Math.cos(a) * 92}
            y2={104 - Math.sin(a) * 92}
            stroke={on ? tone : "currentColor"}
            strokeOpacity={on ? 1 : 0.18}
            strokeWidth="4"
            strokeLinecap="round"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.3, delay: t * 0.9 }}
          />
        );
      })}
    </svg>
  );
}

/** The 24 hours as a radial equaliser: spikes mark satellite passes. */
export function HourDial({ hours }: { hours: number[] }) {
  const max = Math.max(1, ...hours);
  const peak = hours.indexOf(max);
  return (
    <svg viewBox="0 0 240 240" role="img" aria-label={`Detecções por hora do dia em Brasília; pico às ${peak} h`} className="mx-auto w-full max-w-[17rem]">
      <circle cx="120" cy="120" r="46" fill="none" stroke="currentColor" strokeOpacity="0.12" />
      {[0, 6, 12, 18].map((h) => {
        const a = (h / 24) * Math.PI * 2 - Math.PI / 2;
        return (
          <text key={h} x={120 + Math.cos(a) * 30} y={120 + Math.sin(a) * 30 + 4} textAnchor="middle" className="fill-muted-foreground text-[11px] font-bold">
            {h}h
          </text>
        );
      })}
      {hours.map((n, h) => {
        const a = ((h + 0.5) / 24) * Math.PI * 2 - Math.PI / 2;
        const len = 6 + (n / max) * 62;
        return (
          <motion.line
            key={h}
            x1={120 + Math.cos(a) * 52}
            y1={120 + Math.sin(a) * 52}
            x2={120 + Math.cos(a) * (52 + len)}
            y2={120 + Math.sin(a) * (52 + len)}
            stroke={h === peak ? "var(--brasa)" : "var(--folha)"}
            strokeOpacity={h === peak ? 1 : 0.35 + 0.65 * (n / max)}
            strokeWidth="7"
            strokeLinecap="round"
            initial={{ pathLength: 0 }}
            whileInView={{ pathLength: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: h * 0.025, ease: EASE }}
          />
        );
      })}
    </svg>
  );
}

/** Donut of shares with an animated sweep. */
export function Donut({ parts, size = 176 }: { parts: { label: string; n: number; tone: string }[]; size?: number }) {
  const total = parts.reduce((s, p) => s + p.n, 0) || 1;
  const r = 36;
  const C = 2 * Math.PI * r;
  const offsets = parts.map((_, i) => parts.slice(0, i).reduce((s, q) => s + (q.n / total) * C, 0));
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} aria-hidden className="-rotate-90">
      {parts.map((p, i) => {
        const len = (p.n / total) * C;
        const off = offsets[i];
        return (
          <motion.circle
            key={p.label}
            cx="50"
            cy="50"
            r={r}
            fill="none"
            stroke={p.tone}
            strokeWidth="16"
            strokeDasharray={`${Math.max(0, len - 0.8)} ${C}`}
            initial={{ strokeDashoffset: -off + len, opacity: 0 }}
            whileInView={{ strokeDashoffset: -off, opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1, ease: EASE, delay: (off / C) * 0.6 }}
          />
        );
      })}
    </svg>
  );
}

/** Day bars with a lens that travels to the hovered or focused day. */
export function DayBars({ days }: { days: PanoramaDay[] }) {
  const max = Math.max(1, ...days.map((d) => d.n ?? 0));
  const [sel, setSel] = useState(days.length - 1);
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { once: true, margin: "-30px" });
  const d = days[sel];
  return (
    <div>
      <div className="flex items-baseline justify-between gap-4">
        <p className="text-sm text-muted-foreground">
          <span className="font-bold text-foreground">
            {cap(weekday(d.key))}, {dayLabel(d.key)}
          </span>
          {d.partial && " · até agora"}
        </p>
        <p className="text-2xl tabular">{d.n === null ? <span className="text-base text-muted-foreground">sem dado</span> : fmt(d.n)}</p>
      </div>
      <div ref={ref} className="relative mt-4 flex h-52 items-end gap-[3px] sm:gap-1.5" onMouseLeave={() => setSel(days.length - 1)}>
        {days.map((day, i) => {
          const h = day.n === null ? 100 : Math.max(2, (day.n / max) * 100);
          return (
            <button
              key={day.key}
              type="button"
              onMouseEnter={() => setSel(i)}
              onFocus={() => setSel(i)}
              aria-label={`${dayLabel(day.key)}: ${day.n === null ? "sem dado" : `${fmt(day.n)} focos`}${day.partial ? ", parcial" : ""}`}
              className="relative flex h-full flex-1 items-end rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {sel === i && (
                <motion.span layoutId="day-lens" className="absolute -inset-x-0.5 inset-y-0 rounded-lg bg-floresta/[0.06]" transition={{ type: "spring", stiffness: 420, damping: 36 }} />
              )}
              <motion.span
                className={cn(
                  "relative block w-full rounded-[5px]",
                  day.n === null ? "hatch" : day.partial ? "bg-brasa/45" : sel === i ? "bg-brasa" : "bg-floresta/75",
                )}
                initial={{ height: 0 }}
                animate={seen ? { height: `${h}%` } : undefined}
                transition={{ duration: 0.8, delay: i * 0.035, ease: EASE }}
              />
            </button>
          );
        })}
      </div>
      <div className="mt-2 flex justify-between text-[0.72rem] text-muted-foreground tabular">
        <span>{dayLabel(days[0].key)}</span>
        <span>hoje</span>
      </div>
    </div>
  );
}

/** States × days, as a real table. */
export function Heatmap({ ufs, days }: { ufs: { uf: string; total: number; cells: (number | null)[] }[]; days: PanoramaDay[] }) {
  const max = Math.max(1, ...ufs.flatMap((u) => u.cells.map((c) => c ?? 0)));
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[34rem] border-separate border-spacing-[3px] text-[0.72rem]">
        <caption className="sr-only">Focos por estado e por dia, em Brasília</caption>
        <thead>
          <tr>
            <th scope="col" className="w-10 text-left font-bold text-muted-foreground">UF</th>
            {days.map((d, i) => (
              <th key={d.key} scope="col" className="font-normal text-muted-foreground tabular">
                {i % 2 === days.length % 2 ? <span aria-hidden>{d.key.slice(8)}</span> : null}
                <span className="sr-only">{dayLabel(d.key)}</span>
              </th>
            ))}
            <th scope="col" className="pl-2 text-right font-bold text-muted-foreground">Total</th>
          </tr>
        </thead>
        <tbody>
          {ufs.map((u, r) => (
            <tr key={u.uf}>
              <th scope="row" className="text-left font-bold">{u.uf}</th>
              {u.cells.map((c, i) => {
                const k = c === null ? 0 : Math.sqrt(c / max);
                return (
                  <td key={i} className="p-0">
                    <motion.span
                      title={`${u.uf}, ${dayLabel(days[i].key)}: ${c === null ? "sem dado" : fmt(c)}`}
                      className={cn("block h-6 rounded-[4px]", c === null && "hatch")}
                      style={c === null ? undefined : { background: c === 0 ? "color-mix(in srgb, var(--floresta) 6%, transparent)" : `color-mix(in srgb, var(--brasa) ${Math.round(12 + k * 88)}%, var(--papel))` }}
                      initial={{ opacity: 0, scale: 0.6 }}
                      whileInView={{ opacity: 1, scale: 1 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.4, delay: r * 0.04 + i * 0.012 }}
                    >
                      <span className="sr-only">{c === null ? "sem dado" : fmt(c)}</span>
                    </motion.span>
                  </td>
                );
              })}
              <td className="pl-2 text-right tabular">{fmt(u.total)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
