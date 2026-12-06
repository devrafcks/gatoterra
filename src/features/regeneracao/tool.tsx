"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Notice } from "@/components/terra/notice";
import { PlaceTool } from "@/components/terra/place-tool";
import { SeriesBars } from "@/components/terra/series-bars";
import { SourceLine } from "@/components/terra/source-line";
import { Tile, TileLabel } from "@/features/panorama/tool";
import { municipioLabel, type Municipio, type MunicipioMeta } from "@/lib/ibge";
import { loadNdviYear, ndviYears, pool, type NdviYear } from "@/lib/ndvi";
import { fmt2, fmtPct } from "@/lib/format";

const SUGGESTIONS = [
  { id: 5107065, nome: "Querência", uf: "MT" },
  { id: 1505031, nome: "Novo Progresso", uf: "PA" },
  { id: 5106505, nome: "Poconé", uf: "MT" },
  { id: 3301702, nome: "Duque de Caxias", uf: "RJ" },
  { id: 2928901, nome: "São Desidério", uf: "BA" },
];

/** NDVI to a green ramp, papel to floresta; null is hatched in CSS. */
function ramp(v: number) {
  const t = Math.max(0, Math.min(1, (v - 0.1) / 0.8));
  const a = [242, 236, 214];
  const b = [143, 191, 106];
  const c = [26, 44, 30];
  const mix = (p: number[], q: number[], k: number) => p.map((x, i) => Math.round(x + (q[i] - x) * k));
  const [r, g, bl] = t < 0.5 ? mix(a, b, t * 2) : mix(b, c, (t - 0.5) * 2);
  return `rgb(${r} ${g} ${bl})`;
}

function Grid({ y }: { y: NdviYear }) {
  return (
    <figure>
      <div className="grid gap-px overflow-hidden rounded-lg bg-border" style={{ gridTemplateColumns: `repeat(${y.size}, minmax(0, 1fr))` }} aria-hidden>
        {y.grid.map((v, i) => (
          <motion.span
            key={i}
            className={v === null ? "hatch aspect-square" : "aspect-square"}
            style={v === null ? undefined : { background: ramp(v) }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4, delay: (i % y.size) * 0.01 + Math.floor(i / y.size) * 0.01 }}
          />
        ))}
      </div>
      <figcaption className="mt-2 text-sm text-muted-foreground">
        <span className="font-bold text-foreground">{y.year}</span> · NDVI médio {y.mean === null ? "sem dado" : fmt2(y.mean)}
      </figcaption>
    </figure>
  );
}

function Result({ mun, meta }: { mun: Municipio; meta: MunicipioMeta }) {
  const years = useMemo(() => ndviYears(), []);
  const [got, setGot] = useState<Record<number, NdviYear | Error>>({});
  useEffect(() => {
    const ctrl = new AbortController();
    pool(years, 7, (y) => loadNdviYear(meta.centroid.lat, meta.centroid.lon, y, ctrl.signal), (y, r) => {
      if (!ctrl.signal.aborted) setGot((g) => ({ ...g, [y]: r }));
    });
    return () => ctrl.abort();
  }, [years, meta.centroid.lat, meta.centroid.lon]);

  const done = years.filter((y) => got[y]).length;
  const ok = years.map((y) => got[y]).filter((r): r is NdviYear => !!r && !(r instanceof Error));
  const failed = years.filter((y) => got[y] instanceof Error).length;
  const first = ok.find((r) => r.year === years[0]) ?? null;
  const last = ok.find((r) => r.year === years.at(-1)) ?? null;
  const avg = (rs: NdviYear[]) => {
    const v = rs.map((r) => r.mean).filter((x): x is number => x !== null);
    return v.length ? v.reduce((s, x) => s + x, 0) / v.length : null;
  };
  const early = avg(ok.filter((r) => r.year <= years[0] + 6));
  const late = avg(ok.filter((r) => r.year >= years.at(-1)! - 6));
  const trend = early !== null && late !== null ? ((late - early) / early) * 100 : null;

  return (
    <div className="mt-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2 className="text-[clamp(2rem,4vw,3rem)] leading-tight">{municipioLabel(mun)}</h2>
        {done < years.length && (
          <div className="flex min-w-56 items-center gap-3 text-sm text-muted-foreground" role="status">
            <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-floresta/10">
              <motion.span className="block h-full rounded-full bg-folha" animate={{ width: `${(done / years.length) * 100}%` }} />
            </span>
            Lendo o satélite: {done} de {years.length} anos
          </div>
        )}
      </div>
      <p className="mt-2 max-w-2xl text-muted-foreground">
        Um recorte de 5 × 5 km em volta do centro do município ({meta.centroid.lat.toFixed(3)}, {meta.centroid.lon.toFixed(3)}), visto sempre no fim de julho.
      </p>

      <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Tile tone="broto">
          <TileLabel>NDVI médio em {years.at(-1)}</TileLabel>
          <p className="mt-3 text-[clamp(2.4rem,4vw,3.2rem)] leading-none tabular">{last?.mean == null ? "…" : fmt2(last.mean)}</p>
          <p className="mt-2 text-sm text-muted-foreground">de −1 a 1; acima de 0,8 é dossel denso.</p>
        </Tile>
        <Tile tone="papel">
          <TileLabel>Últimos anos contra os primeiros</TileLabel>
          <p className="mt-3 text-[clamp(2.4rem,4vw,3.2rem)] leading-none tabular">{trend === null ? "…" : `${trend >= 0 ? "+" : ""}${fmtPct(trend, 0)}`}</p>
          <p className="mt-2 text-sm text-muted-foreground">média de {years.at(-1)! - 6}–{years.at(-1)} contra {years[0]}–{years[0] + 6}.</p>
        </Tile>
        <Tile tone="dark">
          <TileLabel>Dossel denso em {years.at(-1)}</TileLabel>
          <p className="mt-3 text-[clamp(2.4rem,4vw,3.2rem)] leading-none tabular">{last?.dense == null ? "…" : fmtPct(last.dense * 100, 0)}</p>
          <p className="mt-2 text-sm text-papel/70">{first?.dense == null ? "" : `eram ${fmtPct(first.dense * 100, 0)} em ${years[0]}`}</p>
        </Tile>
        <Tile tone="brasa">
          <TileLabel>Ano mais seco do recorte</TileLabel>
          {(() => {
            const low = ok.filter((r) => r.mean !== null).sort((a, b) => a.mean! - b.mean!)[0];
            return (
              <>
                <p className="mt-3 text-[clamp(2.4rem,4vw,3.2rem)] leading-none tabular">{low ? low.year : "…"}</p>
                <p className="mt-2 text-sm text-muted-foreground">{low ? `NDVI médio ${fmt2(low.mean!)}` : ""}</p>
              </>
            );
          })()}
        </Tile>

        <Tile className="md:col-span-2 xl:col-span-3">
          <h3 className="text-2xl">O verde, ano a ano</h3>
          <div className="mt-4">
            <SeriesBars
              caption={`NDVI médio por ano, ${mun.nome}`}
              unit="NDVI"
              format={fmt2}
              floor={ok.length ? Math.max(0, Math.floor((Math.min(...ok.map((r) => r.mean ?? 1)) - 0.08) * 10) / 10) : undefined}
              tone="var(--folha)"
              focusTone="var(--brasa)"
              items={years.map((y) => {
                const r = got[y];
                return { key: String(y), label: String(y).slice(2), long: String(y), value: r && !(r instanceof Error) ? r.mean : null, note: !r ? "lendo…" : r instanceof Error ? "sem imagem" : undefined };
              })}
            />
          </div>
        </Tile>
        <Tile>
          <h3 className="text-2xl">O mesmo recorte</h3>
          <div className="mt-4 grid grid-cols-2 gap-3">
            {first ? <Grid y={first} /> : <div className="hatch aspect-square rounded-lg" />}
            {last ? <Grid y={last} /> : <div className="hatch aspect-square rounded-lg" />}
          </div>
          <p className="mt-3 text-sm text-muted-foreground">Cada quadrado é um pixel de 250 m. Mais escuro, mais verde.</p>
        </Tile>
      </div>
      {failed > 0 && <Notice kind="stale" className="mt-4">{failed} ano(s) não vieram do serviço MODIS e aparecem como lacuna, não como zero.</Notice>}
      <SourceLine className="mt-4" sourceId="modis-ndvi" period={`${years[0]} a ${years.at(-1)}, composições de fim de julho`} unit="NDVI, de −1 a 1" />
      <Notice kind="info" className="mt-6">
        Verde não é floresta. Pasto, lavoura irrigada e capoeira também ficam verdes, e a seca deixa a floresta mais pálida. Um NDVI que sobe pode ser vegetação voltando, mas só uma visita ao lugar ou um mapa de cobertura confirma regeneração, que ainda está longe de ser restauração completa.
      </Notice>
    </div>
  );
}

export function RegeneracaoTool() {
  return (
    <PlaceTool
      suggestions={SUGGESTIONS}
      placeholder="Escolha um município para ver o verde ao longo dos anos"
      intro="A vegetação também volta. Escolha um lugar para ver, ano a ano desde 2000, quanto verde os satélites enxergam ali."
    >
      {(mun, meta) => <Result mun={mun} meta={meta} />}
    </PlaceTool>
  );
}
