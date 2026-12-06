"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { MunicipioPicker } from "@/components/terra/municipio-picker";
import { Notice, Skeleton } from "@/components/terra/notice";
import { SeriesBars } from "@/components/terra/series-bars";
import { CountUp } from "@/features/panorama/charts";
import { Tile, TileLabel } from "@/features/panorama/tool";
import { BIOMES } from "@/content/biomes";
import { isPreliminary, PRODES, type ProdesBiome } from "@/content/history";
import { fetchJSON } from "@/lib/http";
import { municipioLabel, type Municipio } from "@/lib/ibge";
import { fmt, fmtPct } from "@/lib/format";
import { useLoad } from "@/lib/use-load";
import { cn } from "@/lib/utils";

const tint = (slug: string) => BIOMES.find((b) => b.slug === slug)?.tint ?? "var(--floresta)";
const area = (slug: string) => BIOMES.find((b) => b.slug === slug)?.areaKm2 ?? 0;
const yearsOf = (p: { from: number; to: number }) => Math.max(1, p.to - p.from);
const periodLabel = (p: { from: number; to: number }) => (p.to - p.from <= 1 ? String(p.to) : `${p.from}–${p.to}`);

/** Annual items: a multi-year period becomes its yearly mean, said in the note. */
function annualItems(periods: { from: number; to: number; km2: number }[]) {
  return periods.slice(1).map((p) => ({
    key: `${p.from}-${p.to}`,
    label: String(p.to).slice(2),
    long: periodLabel(p),
    value: p.km2 / yearsOf(p),
    note: [yearsOf(p) > 1 ? `média anual de ${yearsOf(p)} anos` : "", isPreliminary(p.to) ? "estimativa preliminar" : ""].filter(Boolean).join(", ") || undefined,
  }));
}

function BiomeBar({ b }: { b: ProdesBiome }) {
  const total = area(b.slug);
  const base = b.periods[0];
  const since = b.periods.slice(1).reduce((s, p) => s + p.km2, 0);
  const parts = [
    { label: `Desmatado até ${base.to}`, km2: base.km2, color: "var(--brasa)" },
    { label: `Desmatado de ${base.to} a ${b.periods.at(-1)!.to}`, km2: since, color: "#d98a6a" },
    { label: "Não mapeado como desmatado", km2: Math.max(0, total - base.km2 - since), color: tint(b.slug) },
  ];
  return (
    <div>
      <div className="flex h-10 overflow-hidden rounded-full" role="img" aria-label={parts.map((p) => `${p.label}: ${fmtPct((p.km2 / total) * 100, 0)}`).join("; ")}>
        {parts.map((p, i) => (
          <motion.span
            key={p.label}
            style={{ background: p.color }}
            initial={{ width: 0 }}
            whileInView={{ width: `${(p.km2 / total) * 100}%` }}
            viewport={{ once: true }}
            transition={{ duration: 1, delay: i * 0.15, ease: [0.16, 1, 0.3, 1] }}
          />
        ))}
      </div>
      <ul className="mt-3 grid gap-1.5 text-sm sm:grid-cols-3">
        {parts.map((p) => (
          <li key={p.label} className="flex items-start gap-2">
            <i className="mt-1 inline-block size-2.5 shrink-0 rounded-full" style={{ background: p.color }} />
            <span>
              {p.label}
              <span className="block text-muted-foreground tabular">
                {fmt(p.km2)} km² · {fmtPct((p.km2 / total) * 100, 0)}
              </span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

interface MunTable {
  biomes: Record<string, { periods: [number, number][]; areas: Record<string, number[]> }>;
}

function MunicipioProdes({ mun }: { mun: Municipio }) {
  const t = useLoad("prodes-mun", (s) => fetchJSON<MunTable>("/data/prodes-municipios.json", { signal: s }));
  if (t.status === "loading") return <Skeleton className="mt-4 h-60 w-full rounded-[1.4rem]" />;
  if (t.status === "error") return <Notice kind="error" className="mt-4">{t.message}</Notice>;
  const hits = Object.entries(t.value.biomes)
    .map(([slug, d]) => ({ slug, periods: d.periods, areas: d.areas[String(mun.id)] }))
    .filter((h) => h.areas);
  if (!hits.length) return <Notice kind="empty" className="mt-4">O PRODES não registra desmatamento mapeado em {municipioLabel(mun)}. Isso não significa ausência de mudança na paisagem.</Notice>;
  return (
    <div className="mt-4 grid gap-4">
      {hits.map((h) => {
        const periods = h.periods.map(([from, to], i) => ({ from, to, km2: h.areas[i] ?? 0 }));
        const base = periods[0];
        const since = periods.slice(1).reduce((s, p) => s + p.km2, 0);
        return (
          <Tile key={h.slug}>
            <div className="flex flex-wrap items-baseline justify-between gap-3">
              <h3 className="text-2xl">
                {municipioLabel(mun)} · <span className="text-muted-foreground">{BIOMES.find((b) => b.slug === h.slug)?.name}</span>
              </h3>
              <p className="text-sm text-muted-foreground tabular">
                {fmt(base.km2)} km² até {base.to} · {fmt(since)} km² desde então
              </p>
            </div>
            <div className="mt-4">
              <SeriesBars caption={`Desmatamento PRODES por ano em ${mun.nome}`} unit="km²/ano" format={(n) => (n < 10 ? n.toFixed(1).replace(".", ",") : fmt(n))} tone="var(--brasa)" focusTone="var(--floresta)" height="h-40" items={annualItems(periods)} />
            </div>
          </Tile>
        );
      })}
    </div>
  );
}

export function CoberturaExplorer() {
  const [slug, setSlug] = useState("amazonia");
  const [mun, setMun] = useState<Municipio | null>(null);
  const b = PRODES.biomes.find((x) => x.slug === slug)!;
  const annual = annualItems(b.periods);
  const last = b.periods.at(-1)!;
  const prev = b.periods.at(-2)!;
  const lastRate = last.km2 / yearsOf(last);
  const prevRate = prev.km2 / yearsOf(prev);
  const peak = annual.reduce((m, x, i) => ((x.value ?? 0) > (annual[m].value ?? 0) ? i : m), 0);
  const protectedShare = last.km2 > 0 ? ((b.ucKm2.at(-1)! + b.tiKm2.at(-1)!) / last.km2) * 100 : null;
  const ufRecent = Object.entries(b.uf)
    .map(([name, v]) => ({ name, km2: v.slice(-5).reduce((s, x) => s + x, 0) }))
    .filter((u) => u.km2 > 0)
    .sort((a, c) => c.km2 - a.km2)
    .slice(0, 8);
  const maxUf = Math.max(1, ...ufRecent.map((u) => u.km2));
  const fromYear = b.periods.at(-5)!.from;

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {PRODES.biomes.map((x) => (
          <button
            key={x.slug}
            type="button"
            aria-pressed={x.slug === slug}
            onClick={() => setSlug(x.slug)}
            className={cn("relative h-9 rounded-full border px-4 text-sm transition-colors", x.slug === slug ? "border-floresta text-papel" : "border-border bg-card hover:border-musgo")}
          >
            {x.slug === slug && <motion.span layoutId="prodes-biome" className="absolute inset-0 rounded-full" style={{ background: tint(x.slug) }} transition={{ type: "spring", stiffness: 500, damping: 40 }} />}
            <span className="relative">{x.biome}</span>
          </button>
        ))}
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Tile tone="brasa">
          <TileLabel>{b.biome} · {periodLabel(last)}</TileLabel>
          <p className="mt-3 text-[clamp(2.4rem,4vw,3.2rem)] leading-none"><CountUp key={slug} value={lastRate} /></p>
          <p className="mt-2 text-sm text-muted-foreground">km² desmatados no ano{isPreliminary(last.to) ? ", estimativa preliminar" : ""}.</p>
        </Tile>
        <Tile tone="papel">
          <TileLabel>Contra o período anterior</TileLabel>
          <p className="mt-3 text-[clamp(2.4rem,4vw,3.2rem)] leading-none tabular">{prevRate > 0 ? `${lastRate >= prevRate ? "+" : ""}${fmtPct(((lastRate - prevRate) / prevRate) * 100, 0)}` : "—"}</p>
          <p className="mt-2 text-sm text-muted-foreground">em {periodLabel(prev)}: {fmt(prevRate)} km² por ano.</p>
        </Tile>
        <Tile tone="dark">
          <TileLabel>O pior ano da série</TileLabel>
          <p className="mt-3 text-[clamp(2.4rem,4vw,3.2rem)] leading-none tabular">{annual[peak].long}</p>
          <p className="mt-2 text-sm text-papel/70">{fmt(annual[peak].value ?? 0)} km² por ano</p>
        </Tile>
        <Tile tone="broto">
          <TileLabel>Em áreas protegidas · {periodLabel(last)}</TileLabel>
          <p className="mt-3 text-[clamp(2.4rem,4vw,3.2rem)] leading-none tabular">{protectedShare === null ? "—" : fmtPct(protectedShare, 1)}</p>
          <p className="mt-2 text-sm text-muted-foreground">do desmatamento do ano caiu em unidades de conservação e terras indígenas.</p>
        </Tile>

        <Tile className="md:col-span-2 xl:col-span-4">
          <h3 className="text-2xl">O bioma inteiro</h3>
          <p className="mt-1 text-sm text-muted-foreground">Área original do bioma segundo o IBGE: {fmt(area(slug))} km².</p>
          <div className="mt-5">
            <BiomeBar key={slug} b={b} />
          </div>
        </Tile>

        <Tile className="md:col-span-2 xl:col-span-3">
          <h3 className="text-2xl">Desmatamento por ano · {b.biome}</h3>
          <div className="mt-4">
            <SeriesBars key={slug} caption={`Desmatamento PRODES por ano, ${b.biome}`} unit="km²/ano" tone={tint(slug)} focusTone="var(--brasa)" items={annual} />
          </div>
        </Tile>
        <Tile>
          <h3 className="text-2xl">Estados, desde {fromYear}</h3>
          <ul className="mt-4 grid gap-2.5">
            {ufRecent.map((u) => (
              <li key={u.name} className="text-sm">
                <div className="flex justify-between gap-3">
                  <span>{u.name}</span>
                  <span className="tabular text-muted-foreground">{fmt(u.km2)} km²</span>
                </div>
                <div className="mt-1 h-2 overflow-hidden rounded-full bg-floresta/[0.07]">
                  <motion.div key={slug + u.name} className="h-full rounded-full bg-brasa" initial={{ width: 0 }} whileInView={{ width: `${(u.km2 / maxUf) * 100}%` }} viewport={{ once: true }} transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }} />
                </div>
              </li>
            ))}
          </ul>
        </Tile>
      </div>

      <section aria-labelledby="seu-municipio" className="mt-12">
        <h2 id="seu-municipio" className="display text-[clamp(1.8rem,3.6vw,2.8rem)]">E no seu município?</h2>
        <p className="mt-2 max-w-2xl text-muted-foreground">O PRODES também publica a área por município. Escolha um para ver a série completa.</p>
        <div className="mt-5 max-w-2xl">
          <MunicipioPicker onSelect={setMun} label="Escolha um município" placeholder="Digite o nome de um município" />
        </div>
        {mun && <MunicipioProdes key={mun.id} mun={mun} />}
      </section>
    </div>
  );
}
