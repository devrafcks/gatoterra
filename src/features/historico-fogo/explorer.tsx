"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { SeriesBars } from "@/components/terra/series-bars";
import { CountUp } from "@/features/panorama/charts";
import { Tile, TileLabel } from "@/features/panorama/tool";
import { BIOMES } from "@/content/biomes";
import { FIRE, MONTHS, UF_NAMES } from "@/content/history";
import { fmt, fmtPct } from "@/lib/format";
import { cn } from "@/lib/utils";

type Scope = { kind: "br" } | { kind: "biome"; name: string } | { kind: "uf"; uf: string };

const tintOf = (name: string) => BIOMES.find((b) => b.inpeName === name)?.tint ?? "var(--floresta)";

function seriesOf(scope: Scope) {
  if (scope.kind === "biome") return FIRE.biome[scope.name] ?? [];
  if (scope.kind === "uf") return FIRE.uf[scope.uf] ?? [];
  return FIRE.total;
}

export function FireExplorer() {
  const [scope, setScope] = useState<Scope>({ kind: "br" });
  const values = seriesOf(scope);
  const years = FIRE.years;
  const last = values.length - 1;
  const mean = values.reduce((s, v) => s + v, 0) / Math.max(1, values.length);
  const peak = values.indexOf(Math.max(...values));
  const low = values.indexOf(Math.min(...values));
  const tone = scope.kind === "biome" ? tintOf(scope.name) : "var(--floresta)";
  const name = scope.kind === "br" ? "Brasil" : scope.kind === "biome" ? scope.name : UF_NAMES[scope.uf];
  const ufs = useMemo(() => Object.keys(FIRE.uf).sort((a, b) => UF_NAMES[a].localeCompare(UF_NAMES[b], "pt-BR")), []);

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        {[{ kind: "br" } as Scope, ...BIOMES.map((b) => ({ kind: "biome", name: b.inpeName }) as Scope)].map((s) => {
          const label = s.kind === "br" ? "Brasil" : s.kind === "biome" ? s.name : "";
          const on = (s.kind === "br" && scope.kind === "br") || (s.kind === "biome" && scope.kind === "biome" && scope.name === s.name);
          return (
            <button
              key={label}
              type="button"
              aria-pressed={on}
              onClick={() => setScope(s)}
              className={cn("relative h-9 rounded-full border px-4 text-sm transition-colors", on ? "border-floresta text-papel" : "border-border bg-card hover:border-musgo")}
            >
              {on && <motion.span layoutId="fire-scope" className="absolute inset-0 rounded-full bg-floresta" transition={{ type: "spring", stiffness: 500, damping: 40 }} />}
              <span className="relative">{label}</span>
            </button>
          );
        })}
        <label className="ml-1 inline-flex items-center gap-2 text-sm">
          <span className="text-muted-foreground">ou estado</span>
          <select
            value={scope.kind === "uf" ? scope.uf : ""}
            onChange={(e) => setScope(e.target.value ? { kind: "uf", uf: e.target.value } : { kind: "br" })}
            className="h-9 rounded-full border border-border bg-card px-3 text-sm"
          >
            <option value="">Todos</option>
            {ufs.map((uf) => (
              <option key={uf} value={uf}>
                {UF_NAMES[uf]}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Tile tone="brasa">
          <TileLabel>{name} · {years[last]}</TileLabel>
          <p className="mt-3 text-[clamp(2.4rem,4.2vw,3.4rem)] leading-none"><CountUp key={name} value={values[last] ?? 0} /></p>
          <p className="mt-2 text-sm text-muted-foreground">focos do satélite de referência no ano.</p>
        </Tile>
        <Tile tone="papel">
          <TileLabel>Contra a média de {years[0]} a {years[last]}</TileLabel>
          <p className="mt-3 text-[clamp(2.4rem,4.2vw,3.4rem)] leading-none tabular">
            {mean > 0 ? `${values[last] >= mean ? "+" : ""}${fmtPct(((values[last] - mean) / mean) * 100, 0)}` : "—"}
          </p>
          <p className="mt-2 text-sm text-muted-foreground">média anual de {fmt(mean)} focos.</p>
        </Tile>
        <Tile tone="dark">
          <TileLabel>Ano com mais focos</TileLabel>
          <p className="mt-3 text-[clamp(2.4rem,4.2vw,3.4rem)] leading-none tabular">{years[peak]}</p>
          <p className="mt-2 text-sm text-papel/70">{fmt(values[peak] ?? 0)} focos</p>
        </Tile>
        <Tile tone="broto">
          <TileLabel>Ano com menos focos</TileLabel>
          <p className="mt-3 text-[clamp(2.4rem,4.2vw,3.4rem)] leading-none tabular">{years[low]}</p>
          <p className="mt-2 text-sm text-muted-foreground">{fmt(values[low] ?? 0)} focos</p>
        </Tile>
        <Tile className="md:col-span-2 xl:col-span-4">
          <h3 className="text-2xl">Focos por ano · {name}</h3>
          <div className="mt-4">
            <SeriesBars
              key={name}
              caption={`Focos por ano, ${name}`}
              unit="focos"
              tone={tone}
              every={2}
              items={years.map((y, i) => ({ key: String(y), label: String(y).slice(2), long: String(y), value: values[i] ?? null }))}
            />
          </div>
        </Tile>
      </div>
    </div>
  );
}

/** Month × year: when the country burns. Server-rendered table. */
export function FireCalendar() {
  const max = Math.max(...FIRE.months.flat());
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[36rem] border-separate border-spacing-[3px] text-[0.72rem]">
        <caption className="sr-only">Focos do satélite de referência por mês e ano, Brasil</caption>
        <thead>
          <tr>
            <th scope="col" className="w-12 text-left font-bold text-muted-foreground">Ano</th>
            {MONTHS.map((m) => (
              <th key={m} scope="col" className="font-normal text-muted-foreground">{m}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {FIRE.years.map((y, r) => (
            <tr key={y}>
              <th scope="row" className="text-left font-bold tabular">{y}</th>
              {FIRE.months[r].map((n, c) => {
                const k = Math.sqrt(n / max);
                return (
                  <td key={c} className="p-0">
                    <span
                      title={`${MONTHS[c]} de ${y}: ${fmt(n)} focos`}
                      className="block h-5 rounded-[3px]"
                      style={{ background: `color-mix(in srgb, var(--brasa) ${Math.round(6 + k * 94)}%, var(--papel))` }}
                    >
                      <span className="sr-only">{fmt(n)}</span>
                    </span>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
