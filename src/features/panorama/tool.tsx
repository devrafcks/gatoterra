"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { RotateCw } from "lucide-react";
import { Notice, Skeleton } from "@/components/terra/notice";
import { SourceLine } from "@/components/terra/source-line";
import { useFocos } from "@/components/terra/use-focos";
import { BIOMES } from "@/content/biomes";
import { buildPanorama, change, PANORAMA_HOURS } from "@/lib/panorama";
import { fmt, fmtDateTimeBr, fmtPct } from "@/lib/format";
import { cn } from "@/lib/utils";
import { CountUp, DayBars, Delta, Donut, Gauge, Heatmap, HourDial, MiniBars, Ring } from "./charts";

const SATS = [
  { id: "todos", label: "Todos os satélites" },
  { id: "NOAA-20", label: "Só NOAA-20" },
] as const;

const TOTAL_MUNICIPIOS = 5571;
const tintOf = (name: string) => BIOMES.find((b) => b.inpeName === name)?.tint ?? "var(--cinza)";

export function Tile({ className, children, tone = "card" }: { className?: string; children: React.ReactNode; tone?: "card" | "brasa" | "broto" | "agua" | "dark" | "papel" }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      className={cn(
        "relative overflow-hidden rounded-[1.4rem] p-5 sm:p-6",
        tone === "card" && "border border-border bg-card",
        tone === "brasa" && "bg-brasa-soft",
        tone === "broto" && "bg-[#e3eccf]",
        tone === "agua" && "bg-agua-soft",
        tone === "papel" && "bg-papel-2",
        tone === "dark" && "bg-floresta-2 text-papel",
        className,
      )}
    >
      {children}
    </motion.div>
  );
}

export function TileLabel({ children, className }: { children: React.ReactNode; className?: string }) {
  return <p className={cn("meta text-[0.66rem] opacity-75", className)}>{children}</p>;
}

export function PanoramaTool() {
  const { state, retry } = useFocos(PANORAMA_HOURS);
  const [sat, setSat] = useState<(typeof SATS)[number]["id"]>("todos");

  const p = useMemo(() => {
    if (state.status !== "ready") return null;
    const focos = sat === "todos" ? state.data.focos : state.data.focos.filter((f) => f.sat === sat);
    return buildPanorama(focos, { now: state.data.to, from: state.data.from, missingDays: state.data.missingDays });
  }, [state, sat]);

  return (
    <div className="mx-auto mt-10 max-w-[88rem] px-4 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div role="radiogroup" aria-label="Satélites" className="relative inline-flex rounded-full bg-papel-2 p-1">
          {SATS.map((s) => (
            <button
              key={s.id}
              type="button"
              role="radio"
              aria-checked={sat === s.id}
              onClick={() => setSat(s.id)}
              className={cn("relative h-9 rounded-full px-4 text-sm transition-colors", sat === s.id ? "text-papel" : "text-floresta/75 hover:text-floresta")}
            >
              {sat === s.id && <motion.span layoutId="sat-pill" className="absolute inset-0 rounded-full bg-floresta" transition={{ type: "spring", stiffness: 500, damping: 40 }} />}
              <span className="relative">{s.label}</span>
            </button>
          ))}
        </div>
        {state.status === "ready" && (
          <SourceLine
            sourceId="inpe-queimadas"
            period="últimos 14 dias, horário de Brasília"
            extra={state.data.latest ? `última detecção ${fmtDateTimeBr(new Date(state.data.latest))}` : undefined}
          />
        )}
      </div>
      {sat !== "todos" && (
        <p className="mt-3 max-w-2xl text-sm text-muted-foreground">
          Um satélite só torna os dias comparáveis entre si, porque cada passagem conta uma vez. Não é a série oficial do satélite de referência do INPE.
        </p>
      )}

      {state.status === "loading" && (
        <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4" aria-busy="true">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-44 rounded-[1.4rem]" />
          ))}
          <Skeleton className="h-80 rounded-[1.4rem] md:col-span-2 xl:col-span-3" />
          <Skeleton className="h-80 rounded-[1.4rem]" />
          <span className="sr-only">Estamos lendo 15 arquivos diários do INPE…</span>
        </div>
      )}
      {state.status === "error" && (
        <Notice
          kind="error"
          className="mt-6"
          action={
            <button type="button" onClick={retry} className="btn btn-outline h-9 px-3 text-sm">
              <RotateCw className="size-4" aria-hidden /> Tentar de novo
            </button>
          }
        >
          {state.message}
        </Notice>
      )}

      {p && (
        <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <Tile tone="brasa">
            <TileLabel>Últimas 24 horas</TileLabel>
            <p className="mt-3 text-[clamp(2.6rem,4.6vw,3.6rem)] leading-none">
              <CountUp value={p.last24} />
            </p>
            <Delta pct={change(p.last24, p.prev24)} against="sobre as 24 h anteriores" />
            <MiniBars values={p.days.map((d) => d.n)} tone="var(--brasa)" className="mt-5" />
          </Tile>

          <Tile tone="broto">
            <TileLabel>Últimos 7 dias</TileLabel>
            <p className="mt-3 text-[clamp(2.6rem,4.6vw,3.6rem)] leading-none">
              {p.week === null ? <span className="text-2xl">sem dado</span> : <CountUp value={p.week} />}
            </p>
            <Delta pct={change(p.week, p.prevWeek)} against="sobre os 7 dias anteriores" />
            <MiniBars values={p.days.slice(-7).map((d) => d.n)} tone="var(--folha)" className="mt-5" />
          </Tile>

          <Tile tone="agua">
            <TileLabel>Municípios com focos · 24 h</TileLabel>
            <div className="mt-3 flex items-end justify-between gap-3">
              <p className="text-[clamp(2.6rem,4.6vw,3.6rem)] leading-none">
                <CountUp value={p.municipios24} />
              </p>
              <Ring value={p.municipios24 / TOTAL_MUNICIPIOS} tone="var(--agua)">
                {fmtPct((p.municipios24 / TOTAL_MUNICIPIOS) * 100, 0)}
              </Ring>
            </div>
            <p className="mt-3 text-[0.8rem] text-muted-foreground">de 5.571 municípios brasileiros.</p>
            <p className="mt-1 text-[0.8rem] text-muted-foreground">
              Potência radiativa média: {p.meanFrp === null ? "não informada" : `${fmt(p.meanFrp)} MW`}
            </p>
          </Tile>

          <Tile tone="dark">
            <TileLabel>Bioma com mais focos · 24 h</TileLabel>
            {p.biomes[0] ? (
              <>
                <p className="mt-3 text-2xl">{p.biomes[0].name}</p>
                <div className="relative mt-1 grid place-items-center text-papel/90">
                  <Gauge value={p.biomes[0].n / Math.max(1, p.last24)} />
                  <p className="absolute bottom-0 text-4xl leading-none tabular">{fmtPct((p.biomes[0].n / Math.max(1, p.last24)) * 100, 0)}</p>
                </div>
                <p className="mt-2 text-center text-[0.8rem] text-papel/70">dos focos das últimas 24 horas</p>
              </>
            ) : (
              <p className="mt-3 text-papel/80">Nenhum registro neste recorte.</p>
            )}
          </Tile>

          <Tile className="md:col-span-2 xl:col-span-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="text-2xl">Focos por dia</h2>
              <p className="flex items-center gap-3 text-[0.75rem] text-muted-foreground">
                <span className="inline-flex items-center gap-1.5"><i className="inline-block size-2.5 rounded-sm bg-floresta/75" /> dia completo</span>
                <span className="inline-flex items-center gap-1.5"><i className="inline-block size-2.5 rounded-sm bg-brasa/45" /> hoje, parcial</span>
                <span className="inline-flex items-center gap-1.5"><i className="hatch inline-block size-2.5 rounded-sm" /> sem arquivo</span>
              </p>
            </div>
            <div className="mt-4">
              <DayBars days={p.days} />
            </div>
          </Tile>

          <Tile>
            <h2 className="text-2xl">Biomas · 24 h</h2>
            <div className="mt-4 flex justify-center">
              <Donut parts={p.biomes.map((b) => ({ label: b.name, n: b.n, tone: tintOf(b.name) }))} />
            </div>
            <ul className="mt-4 grid gap-1.5 text-sm">
              {p.biomes.map((b) => (
                <li key={b.name} className="flex items-center gap-2">
                  <i className="inline-block size-2.5 rounded-full" style={{ background: tintOf(b.name) }} />
                  <span className="flex-1">{b.name}</span>
                  <span className="tabular">{fmt(b.n)}</span>
                  <span className="w-11 text-right text-muted-foreground tabular">{fmtPct((b.n / Math.max(1, p.last24)) * 100, 0)}</span>
                </li>
              ))}
            </ul>
          </Tile>

          <Tile className="md:col-span-2 xl:col-span-3">
            <h2 className="text-2xl">Estados com mais focos, dia a dia</h2>
            <p className="mt-1 text-sm text-muted-foreground">Os oito estados com mais detecções nos 14 dias. Cor mais intensa, mais focos.</p>
            <div className="mt-5">
              <Heatmap ufs={p.ufs} days={p.days} />
            </div>
          </Tile>

          <Tile tone="papel">
            <h2 className="text-2xl">A hora da detecção</h2>
            <div className="mt-3">
              <HourDial hours={p.hours} />
            </div>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              Detecções por hora de Brasília nos últimos 7 dias. Os picos marcam os horários em que os satélites passam, não a hora em que o fogo começou.
            </p>
          </Tile>
        </div>
      )}

      <Notice kind="info" className="mt-6">
        Um foco é um pixel quente visto em uma passagem de satélite. Não é um incêndio, nem área queimada, nem prova de causa. Satélites diferentes podem ver o mesmo fogo.
      </Notice>
    </div>
  );
}
