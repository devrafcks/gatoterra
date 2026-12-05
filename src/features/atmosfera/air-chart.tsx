"use client";

import { useState } from "react";
import type { AirSeries } from "@/lib/openmeteo";
import { WHO_PM25_24H, windFrom } from "@/lib/openmeteo";
import { fmt1 } from "@/lib/format";

const W = 960;
const H = 300;
const PAD = { l: 44, r: 16, t: 18, b: 34 };

const hour = (t: number) => new Intl.DateTimeFormat("pt-BR", { hour: "2-digit", minute: "2-digit", timeZone: "America/Sao_Paulo" }).format(t);
const day = (t: number) => new Intl.DateTimeFormat("pt-BR", { weekday: "short", day: "2-digit", timeZone: "America/Sao_Paulo" }).format(t);

/**
 * PM2.5 and PM10 over 48 model hours, with the WHO 24-hour guideline as a
 * reference line (not a threshold of safety) and wind arrows along the base.
 * Gaps stay gaps: a null hour breaks the line.
 */
export function AirChart({ air }: { air: AirSeries }) {
  const [hover, setHover] = useState<number | null>(null);
  const n = air.times.length;
  const vals = [...air.pm25, ...air.pm10].filter((v): v is number => v !== null);
  const max = Math.max(WHO_PM25_24H * 1.6, ...vals) * 1.08;
  const x = (i: number) => PAD.l + (i / Math.max(1, n - 1)) * (W - PAD.l - PAD.r);
  const y = (v: number) => PAD.t + (1 - v / max) * (H - PAD.t - PAD.b);
  const line = (s: (number | null)[]) =>
    s.reduce<string>((d, v, i) => (v === null ? d : `${d}${i === 0 || s[i - 1] === null ? "M" : "L"}${x(i).toFixed(1)},${y(v).toFixed(1)}`), "");
  const area = (() => {
    let d = "";
    let open = -1;
    air.pm25.forEach((v, i) => {
      if (v !== null && open < 0) {
        open = i;
        d += `M${x(i)},${y(0)}`;
      }
      if (v !== null) d += `L${x(i)},${y(v)}`;
      const ends = v !== null && (i === n - 1 || air.pm25[i + 1] === null);
      if (ends) {
        d += `L${x(i)},${y(0)}Z`;
        open = -1;
      }
    });
    return d;
  })();
  const nowIdx = air.times.findIndex((t) => t >= air.current.t);
  const ticks = [0, max / 2, max].map((v) => Math.round(v));
  const i = hover ?? (nowIdx >= 0 ? nowIdx : n - 1);

  return (
    <figure>
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <figcaption className="meta text-muted-foreground">PM2,5 e PM10 · µg/m³ · hora de Brasília · modelo</figcaption>
        <p className="meta tabular text-floresta" aria-live="polite">
          {day(air.times[i])} {hour(air.times[i])} · PM2,5 {air.pm25[i] === null ? "sem dado" : fmt1(air.pm25[i]!)} · PM10 {air.pm10[i] === null ? "sem dado" : fmt1(air.pm10[i]!)}
          {air.windDir[i] !== null && ` · vento de ${windFrom(air.windDir[i]!)}`}
        </p>
      </div>
      <svg
        viewBox={`0 0 ${W} ${H + 30}`}
        className="mt-3 h-auto w-full touch-none"
        role="img"
        aria-label="Gráfico de partículas finas e inaláveis nas últimas 24 horas e nas próximas 24 horas. A tabela a seguir traz os mesmos valores."
        onPointerMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          const px = ((e.clientX - r.left) / r.width) * W;
          setHover(Math.max(0, Math.min(n - 1, Math.round(((px - PAD.l) / (W - PAD.l - PAD.r)) * (n - 1)))));
        }}
        onPointerLeave={() => setHover(null)}
      >
        {ticks.map((t) => (
          <g key={t}>
            <line x1={PAD.l} x2={W - PAD.r} y1={y(t)} y2={y(t)} stroke="var(--hairline)" />
            <text x={PAD.l - 8} y={y(t) + 4} textAnchor="end" className="fill-cinza font-mono text-[11px]">
              {t}
            </text>
          </g>
        ))}
        {nowIdx > 0 && <rect x={x(nowIdx)} y={PAD.t} width={W - PAD.r - x(nowIdx)} height={H - PAD.t - PAD.b} fill="var(--papel-2)" opacity={0.7} />}
        {nowIdx > 0 && (
          <text x={x(nowIdx) + 8} y={PAD.t + 14} className="fill-cinza font-mono text-[11px] uppercase">
            previsão
          </text>
        )}
        <path d={area} fill="var(--agua)" opacity={0.12} />
        <path d={line(air.pm10)} fill="none" stroke="var(--cinza)" strokeWidth={1.6} strokeDasharray="5 4" />
        <path d={line(air.pm25)} fill="none" stroke="var(--agua)" strokeWidth={2.4} strokeLinejoin="round" />
        <line x1={PAD.l} x2={W - PAD.r} y1={y(WHO_PM25_24H)} y2={y(WHO_PM25_24H)} stroke="var(--folha)" strokeDasharray="2 4" strokeWidth={1.5} />
        <text x={W - PAD.r} y={y(WHO_PM25_24H) - 6} textAnchor="end" className="fill-folha font-mono text-[11px]">
          OMS, média 24h de PM2,5: {WHO_PM25_24H}
        </text>
        {air.times.map((t, k) =>
          k % 6 === 0 ? (
            <text key={t} x={x(k)} y={H - PAD.b + 18} textAnchor="middle" className="fill-cinza font-mono text-[11px]">
              {hour(t)}
            </text>
          ) : null,
        )}
        {air.windDir.map((d, k) =>
          k % 3 === 0 && d !== null ? (
            <g key={k} transform={`translate(${x(k)},${H + 12}) rotate(${d + 180})`}>
              <path d="M0,-8 L4,4 L0,1 L-4,4Z" fill="var(--floresta)" opacity={0.75} />
            </g>
          ) : null,
        )}
        <line x1={x(i)} x2={x(i)} y1={PAD.t} y2={H - PAD.b} stroke="var(--floresta)" strokeWidth={1} />
        {air.pm25[i] !== null && <circle cx={x(i)} cy={y(air.pm25[i]!)} r={5} fill="var(--card)" stroke="var(--agua)" strokeWidth={2.5} />}
      </svg>
      <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted-foreground">
        <span className="flex items-center gap-2"><span className="h-0.5 w-5 bg-agua" aria-hidden /> PM2,5 (partículas finas)</span>
        <span className="flex items-center gap-2"><span className="h-0 w-5 border-t-2 border-dashed border-cinza" aria-hidden /> PM10 (partículas inaláveis)</span>
        <span className="flex items-center gap-2"><span className="text-floresta" aria-hidden>▲</span> setas: para onde o vento sopra</span>
      </div>
      <table className="sr-only">
        <caption>Valores horários do modelo</caption>
        <thead>
          <tr><th>Hora</th><th>PM2,5 µg/m³</th><th>PM10 µg/m³</th><th>Vento</th></tr>
        </thead>
        <tbody>
          {air.times.map((t, k) => (
            <tr key={t}>
              <td>{day(t)} {hour(t)}</td>
              <td>{air.pm25[k] ?? "sem dado"}</td>
              <td>{air.pm10[k] ?? "sem dado"}</td>
              <td>{air.windDir[k] === null ? "sem dado" : `de ${windFrom(air.windDir[k]!)}, ${air.wind[k] ?? "?"} km/h`}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}
