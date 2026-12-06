"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Notice, Skeleton } from "@/components/terra/notice";
import { PlaceTool } from "@/components/terra/place-tool";
import { SeriesBars } from "@/components/terra/series-bars";
import { SourceLine } from "@/components/terra/source-line";
import { Tile, TileLabel } from "@/features/panorama/tool";
import { MONTHS } from "@/content/history";
import { municipioLabel, type Municipio, type MunicipioMeta } from "@/lib/ibge";
import { findMainRiver, loadDischarge, summarizeWater, type WaterSummary } from "@/lib/water";
import { fmt, fmtDate, fmtPct } from "@/lib/format";
import { useLoad } from "@/lib/use-load";

const SUGGESTIONS = [
  { id: 1302603, nome: "Manaus", uf: "AM" },
  { id: 5106505, nome: "Poconé", uf: "MT" },
  { id: 1100205, nome: "Porto Velho", uf: "RO" },
  { id: 4314902, nome: "Porto Alegre", uf: "RS" },
  { id: 3106200, nome: "Belo Horizonte", uf: "MG" },
];

const W = 720;
const H = 260;
const PAD = { l: 8, r: 8, t: 12, b: 26 };

/** This year against the reference envelope, day by day. */
function Envelope({ s }: { s: WaterSummary }) {
  const [hover, setHover] = useState<number | null>(null);
  const vals = [...s.envelope.flatMap((e) => [e.p90 ?? 0]), ...s.thisYear.q.map((v) => v ?? 0), ...s.lastYear.q.map((v) => v ?? 0)];
  const max = Math.max(1, ...vals) * 1.05;
  const x = (d: number) => PAD.l + (d / 365) * (W - PAD.l - PAD.r);
  const y = (v: number) => H - PAD.b - (v / max) * (H - PAD.t - PAD.b);
  const line = (q: (number | null)[]) => {
    let d = "";
    let pen = false;
    q.forEach((v, i) => {
      if (v === null) {
        pen = false;
        return;
      }
      d += `${pen ? "L" : "M"}${x(i).toFixed(1)},${y(v).toFixed(1)}`;
      pen = true;
    });
    return d;
  };
  const band =
    s.envelope.map((e, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(e.p90 ?? 0).toFixed(1)}`).join("") +
    [...s.envelope].reverse().map((e, i) => `L${x(365 - i).toFixed(1)},${y(e.p10 ?? 0).toFixed(1)}`).join("") +
    "Z";
  const h = hover ?? null;
  const hv = h === null ? null : s.thisYear.q[h];
  return (
    <div>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="h-auto w-full touch-none"
        role="img"
        aria-label={`Vazão diária de ${s.thisYear.year} comparada com a faixa normal de ${s.refFrom} a ${s.refTo}`}
        onPointerMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          const d = Math.round((((e.clientX - r.left) / r.width) * W - PAD.l) / ((W - PAD.l - PAD.r) / 365));
          setHover(Math.max(0, Math.min(365, d)));
        }}
        onPointerLeave={() => setHover(null)}
      >
        {MONTHS.map((m, i) => (
          <g key={m}>
            <line x1={x((i * 365) / 12)} x2={x((i * 365) / 12)} y1={PAD.t} y2={H - PAD.b} stroke="currentColor" strokeOpacity="0.07" />
            <text x={x((i * 365) / 12 + 15)} y={H - 8} textAnchor="middle" className="fill-muted-foreground text-[11px]">{m}</text>
          </g>
        ))}
        <path d={band} fill="var(--agua)" fillOpacity="0.14" />
        <path d={line(s.envelope.map((e) => e.p50))} fill="none" stroke="var(--agua)" strokeOpacity="0.55" strokeWidth="1.4" strokeDasharray="4 4" />
        <path d={line(s.lastYear.q)} fill="none" stroke="var(--musgo)" strokeWidth="1.6" />
        <motion.path d={line(s.thisYear.q)} fill="none" stroke="var(--floresta)" strokeWidth="2.6" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.6, ease: [0.16, 1, 0.3, 1] }} />
        {h !== null && (
          <g>
            <line x1={x(h)} x2={x(h)} y1={PAD.t} y2={H - PAD.b} stroke="var(--floresta)" strokeOpacity="0.35" />
            {hv != null && <circle cx={x(h)} cy={y(hv)} r="4.5" fill="var(--floresta)" stroke="var(--card)" strokeWidth="2" />}
          </g>
        )}
      </svg>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-3 text-[0.78rem] text-muted-foreground">
        <p className="flex flex-wrap gap-x-4 gap-y-1">
          <span className="inline-flex items-center gap-1.5"><i className="inline-block h-0.5 w-4 bg-floresta" /> {s.thisYear.year}</span>
          <span className="inline-flex items-center gap-1.5"><i className="inline-block h-0.5 w-4 bg-musgo" /> {s.lastYear.year}</span>
          <span className="inline-flex items-center gap-1.5"><i className="inline-block h-2.5 w-4 rounded-sm bg-agua/20" /> faixa normal (10% a 90%), {s.refFrom}–{s.refTo}</span>
        </p>
        {h !== null && (
          <p className="tabular text-foreground">
            dia {h + 1}: {hv == null ? "sem dado" : `${fmt(hv)} m³/s`} · mediana {s.envelope[h].p50 == null ? "—" : `${fmt(s.envelope[h].p50!)} m³/s`}
          </p>
        )}
      </div>
    </div>
  );
}

function Result({ mun, meta }: { mun: Municipio; meta: MunicipioMeta }) {
  const river = useLoad(`river:${mun.id}`, (sig) => findMainRiver(meta.bbox, sig));
  const cell = river.status === "ready" ? river.value : null;
  const data = useLoad(cell ? `q:${cell.lat}:${cell.lon}` : null, (sig) => loadDischarge(cell!.lat, cell!.lon, sig));
  const err = river.status === "error" ? river.message : data.status === "error" ? data.message : null;
  if (err) return <Notice kind="error" className="mt-8">{err}</Notice>;
  if (data.status !== "ready" || !cell)
    return (
      <div className="mt-10 grid gap-4" aria-busy="true">
        <Skeleton className="h-28 w-full rounded-[1.4rem]" />
        <Skeleton className="h-80 w-full rounded-[1.4rem]" />
        <span className="sr-only">Procurando o rio principal e lendo a vazão desde 1997…</span>
      </div>
    );
  const s = summarizeWater(data.value);
  const anomaly = s.latest?.median ? ((s.latest.q - s.latest.median) / s.latest.median) * 100 : null;
  const complete = s.years.filter((y) => y.mean !== null);
  const driest = [...complete].sort((a, b) => (a.min ?? 0) - (b.min ?? 0))[0];
  const firstDecade = complete.filter((y) => y.year < complete[0].year + 10);
  const lastDecade = complete.filter((y) => y.year > complete.at(-1)!.year - 10);
  const avg = (ys: typeof complete) => ys.reduce((a, y) => a + (y.mean ?? 0), 0) / Math.max(1, ys.length);
  const trend = firstDecade.length && lastDecade.length ? ((avg(lastDecade) - avg(firstDecade)) / avg(firstDecade)) * 100 : null;

  return (
    <div className="mt-10">
      <h2 className="text-[clamp(2rem,4vw,3rem)] leading-tight">{municipioLabel(mun)}</h2>
      <p className="mt-2 max-w-2xl text-muted-foreground">
        O maior rio que o modelo enxerga dentro do município, na célula {cell.lat.toFixed(3)}, {cell.lon.toFixed(3)}, com vazão média de {fmt(cell.mean)} m³/s no último ano.
      </p>
      <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Tile tone="agua">
          <TileLabel>Vazão agora</TileLabel>
          <p className="mt-3 text-[clamp(2.2rem,3.8vw,3rem)] leading-none tabular">{s.latest ? fmt(s.latest.q) : "—"}</p>
          <p className="mt-2 text-sm text-muted-foreground">m³/s em {s.latest ? fmtDate(s.latest.date) : "—"}</p>
        </Tile>
        <Tile tone="papel">
          <TileLabel>Contra o normal para a data</TileLabel>
          <p className="mt-3 text-[clamp(2.2rem,3.8vw,3rem)] leading-none tabular">{anomaly === null ? "—" : `${anomaly >= 0 ? "+" : ""}${fmtPct(anomaly, 0)}`}</p>
          <p className="mt-2 text-sm text-muted-foreground">sobre a mediana de {s.refFrom}–{s.refTo} no mesmo dia.</p>
        </Tile>
        <Tile tone="dark">
          <TileLabel>Ano de vazão mais baixa</TileLabel>
          <p className="mt-3 text-[clamp(2.2rem,3.8vw,3rem)] leading-none tabular">{driest?.year ?? "—"}</p>
          <p className="mt-2 text-sm text-papel/70">mínimo de {driest?.min == null ? "—" : fmt(driest.min)} m³/s</p>
        </Tile>
        <Tile tone="broto">
          <TileLabel>Última década contra a primeira</TileLabel>
          <p className="mt-3 text-[clamp(2.2rem,3.8vw,3rem)] leading-none tabular">{trend === null ? "—" : `${trend >= 0 ? "+" : ""}${fmtPct(trend, 0)}`}</p>
          <p className="mt-2 text-sm text-muted-foreground">na vazão média anual.</p>
        </Tile>
        <Tile className="md:col-span-2 xl:col-span-4">
          <h3 className="text-2xl">{s.thisYear.year} dia a dia, contra o normal</h3>
          <div className="mt-4">
            <Envelope s={s} />
          </div>
        </Tile>
        <Tile className="md:col-span-2 xl:col-span-4">
          <h3 className="text-2xl">Vazão média por ano</h3>
          <div className="mt-4">
            <SeriesBars
              caption={`Vazão média anual, ${mun.nome}`}
              unit="m³/s"
              tone="var(--agua)"
              focusTone="var(--floresta)"
              height="h-44"
              every={2}
              items={s.years.map((y) => ({ key: String(y.year), label: String(y.year).slice(2), long: String(y.year), value: y.mean }))}
            />
          </div>
        </Tile>
      </div>
      <SourceLine className="mt-4" sourceId="glofas" period={`desde ${s.refFrom}`} unit="m³/s" />
      <Notice kind="info" className="mt-6">
        É modelo, não régua de rio. O GloFAS simula a vazão a partir de chuva e relevo numa grade de cerca de 5 km; em rios pequenos ou com barragens, o valor pode se afastar do medido nas estações da ANA.
      </Notice>
    </div>
  );
}

export function AguaTool() {
  return (
    <PlaceTool
      suggestions={SUGGESTIONS}
      placeholder="Escolha um município para ver o rio de lá"
      intro="Rios também têm memória. Escolha um lugar para ver quanta água passa no rio principal hoje, comparada com quase trinta anos."
    >
      {(mun, meta) => <Result mun={mun} meta={meta} />}
    </PlaceTool>
  );
}
