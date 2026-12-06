"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Download, RotateCw } from "lucide-react";
import { Notice, Skeleton } from "@/components/terra/notice";
import { SeriesBars } from "@/components/terra/series-bars";
import { SourceLine } from "@/components/terra/source-line";
import { CountUp } from "@/features/panorama/charts";
import { Tile, TileLabel } from "@/features/panorama/tool";
import { UF_NAMES } from "@/content/history";
import { DETER_LAYERS, deterMapUrl, deterUrl, loadDeter, summarizeDeter, type DeterBiome } from "@/lib/deter";
import { fmt, fmt1, fmtDate } from "@/lib/format";
import { useLoad } from "@/lib/use-load";
import { cn } from "@/lib/utils";

const PERIODS = [30, 90] as const;
const iso = (t: number) => new Date(t).toISOString().slice(0, 10);
const ha = (km2: number) => km2 * 100;

function Segmented<T extends string | number>({ label, value, options, onChange, id }: { label: string; value: T; options: { v: T; label: string }[]; onChange: (v: T) => void; id: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex rounded-full bg-papel-2 p-1">
      {options.map((o) => (
        <button
          key={String(o.v)}
          type="button"
          role="radio"
          aria-checked={value === o.v}
          onClick={() => onChange(o.v)}
          className={cn("relative h-9 rounded-full px-4 text-sm transition-colors", value === o.v ? "text-papel" : "text-floresta/75 hover:text-floresta")}
        >
          {value === o.v && <motion.span layoutId={id} className="absolute inset-0 rounded-full bg-floresta" transition={{ type: "spring", stiffness: 500, damping: 40 }} />}
          <span className="relative">{o.label}</span>
        </button>
      ))}
    </div>
  );
}

export function AlertasTool() {
  const [biome, setBiome] = useState<DeterBiome>("amazonia");
  const [days, setDays] = useState<(typeof PERIODS)[number]>(30);
  // Day granularity keeps the key stable through the session.
  const [today] = useState(() => iso(Date.now()));
  const since = iso(Date.parse(`${today}T00:00:00Z`) - days * 86_400_000);
  const [nonce, setNonce] = useState(0);
  const state = useLoad(`${biome}:${since}:${nonce}`, (signal) => loadDeter(biome, since, signal));
  const s = state.status === "ready" ? summarizeDeter(state.value, since, today) : null;
  const map = deterMapUrl(biome, since);
  const name = DETER_LAYERS[biome].name;
  const maxClass = s ? Math.max(1e-9, ...s.classes.map((c) => c.km2)) : 1;
  const maxUf = s ? Math.max(1e-9, ...s.ufs.map((u) => u.km2)) : 1;

  return (
    <div className="mx-auto mt-10 max-w-[88rem] px-4 sm:px-6">
      <div className="flex flex-wrap items-center gap-3">
        <Segmented id="deter-biome" label="Bioma" value={biome} onChange={setBiome} options={[{ v: "amazonia", label: "Amazônia" }, { v: "cerrado", label: "Cerrado" }]} />
        <Segmented id="deter-days" label="Período" value={days} onChange={setDays} options={PERIODS.map((p) => ({ v: p, label: `${p} dias` }))} />
        <a href={deterUrl(biome, since, false)} className="btn btn-outline ml-auto h-10 px-4 text-sm" rel="noopener noreferrer">
          <Download className="size-4" aria-hidden /> CSV do TerraBrasilis
        </a>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <Tile className="p-3! sm:p-4!">
          <div className="relative overflow-hidden rounded-[1rem] bg-papel">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              key={`${map.url}:${nonce}`}
              src={map.url}
              width={map.width}
              height={map.height}
              alt={`Mapa do bioma ${name} com os alertas DETER desde ${fmtDate(since)} em vermelho-tijolo`}
              className="h-auto w-full"
            />
            <p className="meta absolute bottom-3 left-3 rounded-full bg-card/90 px-2.5 py-1 text-[0.6rem] text-muted-foreground backdrop-blur">
              <i className="mr-1.5 inline-block size-2 rounded-[2px] bg-brasa align-middle" />
              alertas desde {fmtDate(since)}
            </p>
          </div>
        </Tile>

        <div className="grid content-start gap-4 sm:grid-cols-2 lg:grid-cols-2">
          {state.status === "loading" && [0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-36 rounded-[1.4rem]" />)}
          {state.status === "error" && (
            <Notice
              kind="error"
              className="sm:col-span-2"
              action={
                <button type="button" onClick={() => setNonce((n) => n + 1)} className="btn btn-outline h-9 px-3 text-sm">
                  <RotateCw className="size-4" aria-hidden /> Tentar de novo
                </button>
              }
            >
              {state.message}
            </Notice>
          )}
          {s && (
            <>
              <Tile tone="brasa">
                <TileLabel>Área em alerta</TileLabel>
                <p className="mt-3 text-[clamp(2.2rem,3.6vw,3rem)] leading-none"><CountUp key={`${biome}${days}`} value={ha(s.km2)} /></p>
                <p className="mt-2 text-sm text-muted-foreground">hectares, {fmt1(s.km2)} km²</p>
              </Tile>
              <Tile tone="papel">
                <TileLabel>Alertas publicados</TileLabel>
                <p className="mt-3 text-[clamp(2.2rem,3.6vw,3rem)] leading-none"><CountUp key={`n${biome}${days}`} value={s.count} /></p>
                <p className="mt-2 text-sm text-muted-foreground">polígonos de alerta no período</p>
              </Tile>
              <Tile tone="dark">
                <TileLabel>Supressão da vegetação</TileLabel>
                <p className="mt-3 text-[clamp(2.2rem,3.6vw,3rem)] leading-none tabular">{s.km2 > 0 ? `${fmt((s.lossKm2 / s.km2) * 100)}%` : "—"}</p>
                <p className="mt-2 text-sm text-papel/70">da área é desmatamento ou mineração; o resto é degradação, corte seletivo ou cicatriz de fogo.</p>
              </Tile>
              <Tile tone="broto">
                <TileLabel>Último alerta publicado</TileLabel>
                <p className="mt-3 text-[clamp(1.8rem,3vw,2.4rem)] leading-none">{s.latest ? fmtDate(s.latest) : "—"}</p>
                <p className="mt-2 text-sm text-muted-foreground">O DETER é publicado com alguns dias de atraso.</p>
              </Tile>
            </>
          )}
        </div>
      </div>

      {s && s.count === 0 && <Notice kind="empty" className="mt-4">Nenhum alerta publicado neste recorte. Nuvens e o atraso de publicação podem explicar a ausência.</Notice>}

      {s && s.count > 0 && (
        <div className="mt-4 grid gap-4 lg:grid-cols-3">
          <Tile className="lg:col-span-2">
            <h2 className="text-2xl">Área em alerta por semana</h2>
            <div className="mt-4">
              <SeriesBars
                key={`${biome}${days}`}
                caption={`Área em alerta por semana, ${name}`}
                unit="ha"
                tone="var(--brasa)"
                focusTone="var(--floresta)"
                height="h-44"
                every={days > 30 ? 2 : 1}
                initial={s.weeks.findLastIndex((w) => !s.latest || w.start <= s.latest)}
                items={s.weeks.map((w) => ({
                  key: w.start,
                  label: w.start.slice(8, 10) + "/" + w.start.slice(5, 7),
                  long: `Semana de ${fmtDate(w.start)}`,
                  value: s.latest && w.start > s.latest ? null : ha(w.km2),
                  note: s.latest && w.start > s.latest ? "ainda não publicada" : undefined,
                }))}
              />
            </div>
          </Tile>
          <Tile>
            <h2 className="text-2xl">Por classe</h2>
            <ul className="mt-4 grid gap-3">
              {s.classes.map((c) => (
                <li key={c.cls}>
                  <div className="flex justify-between gap-3 text-sm">
                    <span>{c.label}</span>
                    <span className="tabular text-muted-foreground">{fmt(ha(c.km2))} ha</span>
                  </div>
                  <div className="mt-1 h-2 overflow-hidden rounded-full bg-floresta/[0.07]">
                    <motion.div
                      className="h-full rounded-full"
                      style={{ background: c.cls.startsWith("DESMAT") || c.cls === "MINERACAO" ? "var(--brasa)" : "var(--musgo)" }}
                      initial={{ width: 0 }}
                      whileInView={{ width: `${(c.km2 / maxClass) * 100}%` }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          </Tile>
          <Tile>
            <h2 className="text-2xl">Por estado</h2>
            <ul className="mt-4 grid gap-2.5">
              {s.ufs.slice(0, 9).map((u) => (
                <li key={u.uf} className="grid grid-cols-[2.2rem_1fr_auto] items-center gap-3 text-sm">
                  <span className="font-bold" title={UF_NAMES[u.uf]}>{u.uf}</span>
                  <span className="h-2 overflow-hidden rounded-full bg-floresta/[0.07]">
                    <motion.span
                      className="block h-full rounded-full bg-floresta"
                      initial={{ width: 0 }}
                      whileInView={{ width: `${(u.km2 / maxUf) * 100}%` }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
                    />
                  </span>
                  <span className="tabular text-muted-foreground">{fmt(ha(u.km2))} ha</span>
                </li>
              ))}
            </ul>
          </Tile>
          <Tile className="lg:col-span-2">
            <h2 className="text-2xl">Municípios com mais área em alerta</h2>
            <ol className="mt-4 grid gap-x-8 sm:grid-cols-2">
              {s.municipios.map((m, i) => (
                <li key={`${m.name}${m.uf}`} className="flex items-baseline gap-3 border-b border-border py-2.5 text-sm">
                  <span className="w-5 text-muted-foreground tabular">{i + 1}</span>
                  <span className="flex-1">
                    {m.name} <span className="text-muted-foreground">· {m.uf}</span>
                  </span>
                  <span className="tabular">{fmt(ha(m.km2))} ha</span>
                </li>
              ))}
            </ol>
          </Tile>
        </div>
      )}

      <SourceLine className="mt-4" sourceId="inpe-deter" period={`desde ${fmtDate(since)}`} unit="hectares (1 km² = 100 ha)" />
      <Notice kind="info" className="mt-6">
        Alerta não é taxa anual. O DETER existe para orientar a fiscalização: tem área mínima de cerca de 3 hectares, é revisado e pode registrar o mesmo lugar mais de uma vez. O desmatamento oficial do ano é medido pelo PRODES.
      </Notice>
    </div>
  );
}
