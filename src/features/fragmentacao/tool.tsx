"use client";

import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { Notice, Skeleton } from "@/components/terra/notice";
import { PlaceTool } from "@/components/terra/place-tool";
import { SourceLine } from "@/components/terra/source-line";
import { CountUp, Ring } from "@/features/panorama/charts";
import { Tile, TileLabel } from "@/features/panorama/tool";
import { biomesIn, classify, CLS, forestMapUrl, fragments, frameFor } from "@/lib/fragmentation";
import { municipioShape, municipioLabel, type Municipio, type MunicipioMeta } from "@/lib/ibge";
import { fmt, fmtPct } from "@/lib/format";
import { useLoad } from "@/lib/use-load";

const SUGGESTIONS = [
  { id: 1505031, nome: "Novo Progresso", uf: "PA" },
  { id: 1100205, nome: "Porto Velho", uf: "RO" },
  { id: 5107065, nome: "Querência", uf: "MT" },
  { id: 2928901, nome: "São Desidério", uf: "BA" },
  { id: 3304557, nome: "Rio de Janeiro", uf: "RJ" },
];

/** Patch-size classes, in hectares, from largest to smallest. */
const BUCKETS = [
  { min: 100_000, label: "Mais de 100 mil ha", color: "#1A2C1E" },
  { min: 10_000, label: "10 mil a 100 mil ha", color: "#365B3E" },
  { min: 1_000, label: "1 mil a 10 mil ha", color: "#5E9446" },
  { min: 100, label: "100 a 1 mil ha", color: "#8FBF6A" },
  { min: 0, label: "Menos de 100 ha", color: "#C5DDA8" },
];
const PAINT = { loss: [231, 201, 188], water: [47, 99, 130], nonForest: [217, 210, 184] };

const hex = (h: string) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];

async function analyse(mun: Municipio, meta: MunicipioMeta, signal: AbortSignal) {
  const [w0, s0, e0, n0] = meta.bbox;
  const pad = Math.max(e0 - w0, n0 - s0) * 0.03;
  const bbox: [number, number, number, number] = [w0 - pad, s0 - pad, e0 + pad, n0 + pad];
  const [w, s, e, n] = bbox;
  const { width, height, pixelM } = frameFor(bbox);
  const biomes = biomesIn(bbox);
  const [blob, shape] = await Promise.all([
    fetch(forestMapUrl(bbox, biomes, width, height), { signal }).then((r) => {
      if (!r.ok || !r.headers.get("content-type")?.includes("image")) throw new Error("O TerraBrasilis não devolveu o mapa do PRODES agora.");
      return r.blob();
    }),
    municipioShape(mun.id, signal),
  ]);
  const bitmap = await createImageBitmap(blob);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(bitmap, 0, 0, width, height);
  const rgba = ctx.getImageData(0, 0, width, height).data;

  // Municipality mask, in the same plate carrée frame as the WMS image.
  const px = (lon: number, lat: number): [number, number] => [((lon - w) / (e - w)) * width, ((n - lat) / (n - s)) * height];
  const outline = new Path2D();
  const polys = shape.type === "Polygon" ? [shape.coordinates] : shape.type === "MultiPolygon" ? shape.coordinates : [];
  for (const poly of polys)
    for (const ring of poly as number[][][]) {
      ring.forEach(([lon, lat], i) => (i ? outline.lineTo(...px(lon, lat)) : outline.moveTo(...px(lon, lat))));
      outline.closePath();
    }
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = "#000";
  ctx.fill(outline, "evenodd");
  const mask = ctx.getImageData(0, 0, width, height).data;

  const cls = classify(rgba, mask);
  const st = fragments(cls, width, height);
  const haPerPx = (pixelM * pixelM) / 10_000;
  const bucketOf = (size: number) => BUCKETS.findIndex((b) => size * haPerPx >= b.min);
  const bucketHa = BUCKETS.map(() => 0);
  const bucketN = BUCKETS.map(() => 0);
  for (let id = 1; id < st.sizes.length; id++) {
    const k = bucketOf(st.sizes[id]);
    bucketHa[k] += st.sizes[id] * haPerPx;
    bucketN[k]++;
  }

  const paint = new ImageData(width, height);
  const colors = BUCKETS.map((b) => hex(b.color));
  for (let i = 0; i < cls.length; i++) {
    const c = cls[i];
    if (c === CLS.outside) continue;
    const rgb = c === CLS.veg ? colors[bucketOf(st.sizes[st.label[i]])] : c === CLS.loss ? PAINT.loss : c === CLS.water ? PAINT.water : PAINT.nonForest;
    paint.data.set([rgb[0], rgb[1], rgb[2], 255], i * 4);
  }
  const usable = st.inside - st.water;
  return {
    paint,
    outline,
    width,
    height,
    pixelM,
    biomes,
    vegPct: usable > 0 ? (st.veg / usable) * 100 : null,
    lossPct: usable > 0 ? (st.loss / usable) * 100 : null,
    patches: st.patches,
    bigPatches: bucketN[0] + bucketN[1] + bucketN[2],
    largestShare: st.veg ? (st.largest / st.veg) * 100 : null,
    edgeShare: st.veg ? (st.edge / st.veg) * 100 : null,
    vegHa: st.veg * haPerPx,
    bucketHa,
    bucketN,
    nonForest: st.nonForest > 0,
  };
}

function Result({ mun, meta }: { mun: Municipio; meta: MunicipioMeta }) {
  const state = useLoad(`frag:${mun.id}`, (signal) => analyse(mun, meta, signal));
  const ref = useRef<HTMLCanvasElement>(null);
  const r = state.status === "ready" ? state.value : null;
  useEffect(() => {
    if (!r || !ref.current) return;
    const ctx = ref.current.getContext("2d")!;
    ctx.putImageData(r.paint, 0, 0);
    ctx.strokeStyle = "#263E2B";
    ctx.lineWidth = 1.5;
    ctx.stroke(r.outline);
  }, [r]);

  if (state.status === "error") return <Notice kind="error" className="mt-8">{state.message}</Notice>;
  if (!r)
    return (
      <div className="mt-10 grid gap-4 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]" aria-busy="true">
        <Skeleton className="aspect-[4/3] w-full rounded-[1.4rem]" />
        <div className="grid gap-4">
          <Skeleton className="h-32 rounded-[1.4rem]" />
          <Skeleton className="h-32 rounded-[1.4rem]" />
        </div>
        <span className="sr-only">Lendo o mapa do PRODES e contando os fragmentos…</span>
      </div>
    );
  const maxB = Math.max(1, ...r.bucketHa);

  return (
    <div className="mt-10">
      <h2 className="text-[clamp(2rem,4vw,3rem)] leading-tight">{municipioLabel(mun)}</h2>
      <div className="mt-6 grid gap-4 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <Tile className="p-3! sm:p-4!">
          <canvas
            ref={ref}
            width={r.width}
            height={r.height}
            role="img"
            aria-label={`Mapa de ${mun.nome}: vegetação nativa em verde, mais escura quanto maior o fragmento; áreas desmatadas em rosa-tijolo; água em azul`}
            className="h-auto w-full rounded-[1rem] bg-papel [image-rendering:pixelated]"
          />
          <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 px-1 text-[0.75rem] text-muted-foreground">
            {BUCKETS.map((b) => (
              <li key={b.label} className="inline-flex items-center gap-1.5"><i className="inline-block size-2.5 rounded-sm" style={{ background: b.color }} />{b.label}</li>
            ))}
            <li className="inline-flex items-center gap-1.5"><i className="inline-block size-2.5 rounded-sm" style={{ background: "rgb(231 201 188)" }} />desmatado</li>
            <li className="inline-flex items-center gap-1.5"><i className="inline-block size-2.5 rounded-sm bg-agua" />água</li>
            {r.nonForest && <li className="inline-flex items-center gap-1.5"><i className="inline-block size-2.5 rounded-sm" style={{ background: "rgb(217 210 184)" }} />vegetação natural não florestal</li>}
          </ul>
        </Tile>
        <div className="grid content-start gap-4 sm:grid-cols-2">
          <Tile tone="broto">
            <TileLabel>Vegetação nativa que resta</TileLabel>
            <div className="mt-3 flex items-end justify-between gap-3">
              <p className="text-[clamp(2.2rem,3.6vw,3rem)] leading-none tabular">{r.vegPct === null ? "—" : fmtPct(r.vegPct, 0)}</p>
              <Ring value={(r.vegPct ?? 0) / 100} tone="var(--folha)" />
            </div>
            <p className="mt-2 text-sm text-muted-foreground">{fmt(r.vegHa)} ha, fora a água</p>
          </Tile>
          <Tile tone="brasa">
            <TileLabel>Fragmentos de vegetação</TileLabel>
            <p className="mt-3 text-[clamp(2.2rem,3.6vw,3rem)] leading-none"><CountUp value={r.patches} /></p>
            <p className="mt-2 text-sm text-muted-foreground">{fmt(r.bigPatches)} com mais de 1 mil ha</p>
          </Tile>
          <Tile tone="dark">
            <TileLabel>No maior fragmento</TileLabel>
            <p className="mt-3 text-[clamp(2.2rem,3.6vw,3rem)] leading-none tabular">{r.largestShare === null ? "—" : fmtPct(r.largestShare, 0)}</p>
            <p className="mt-2 text-sm text-papel/70">da vegetação que resta está num só bloco contínuo.</p>
          </Tile>
          <Tile tone="papel">
            <TileLabel>Vegetação na borda</TileLabel>
            <p className="mt-3 text-[clamp(2.2rem,3.6vw,3rem)] leading-none tabular">{r.edgeShare === null ? "—" : fmtPct(r.edgeShare, 0)}</p>
            <p className="mt-2 text-sm text-muted-foreground">fica a até {fmt(r.pixelM)} m de uma área aberta, onde o vento, o fogo e a seca entram mais.</p>
          </Tile>
          <Tile className="sm:col-span-2">
            <h3 className="text-xl">Quanto da vegetação está em cada tamanho de fragmento</h3>
            <ul className="mt-4 grid gap-3">
              {BUCKETS.map((b, i) => (
                <li key={b.label} className="grid grid-cols-[8.5rem_1fr_auto] items-center gap-3 text-sm">
                  <span>{b.label}</span>
                  <span className="h-2.5 overflow-hidden rounded-full bg-floresta/[0.07]">
                    <motion.span
                      className="block h-full rounded-full"
                      style={{ background: b.color }}
                      initial={{ width: 0 }}
                      whileInView={{ width: `${(r.bucketHa[i] / maxB) * 100}%` }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
                    />
                  </span>
                  <span className="text-right tabular text-muted-foreground">{fmt(r.bucketHa[i])} ha · {fmt(r.bucketN[i])}</span>
                </li>
              ))}
            </ul>
          </Tile>
        </div>
      </div>
      <SourceLine className="mt-4" sourceId="inpe-prodes-wfs" period="mapa acumulado até o último ano publicado" unit={`pixel de ${fmt(r.pixelM)} m`} />
      <Notice kind="info" className="mt-6">
        O PRODES mapeia a remoção da vegetação nativa, não a degradação nem a regeneração. Fragmentos menores que um pixel ({fmt(r.pixelM)} m) não aparecem, e dois blocos ligados por uma faixa estreita contam como um só. É uma leitura da paisagem, não um estudo de conectividade ecológica.
      </Notice>
    </div>
  );
}

export function FragmentacaoTool() {
  return (
    <PlaceTool
      suggestions={SUGGESTIONS}
      placeholder="Escolha um município para ver os fragmentos de vegetação"
      intro="Uma floresta em pedaços não funciona como uma floresta inteira. Escolha um lugar para ver quanto resta e em quantos pedaços."
    >
      {(mun, meta) => <Result mun={mun} meta={meta} />}
    </PlaceTool>
  );
}
