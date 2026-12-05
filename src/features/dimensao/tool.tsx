"use client";

import { useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { GraduationCap } from "lucide-react";
import { MunicipioPicker } from "@/components/terra/municipio-picker";
import { Notice } from "@/components/terra/notice";
import { QualityTag, SourceLine } from "@/components/terra/source-line";
import { INDICATORS } from "@/content/indicators";
import { BIOMES } from "@/content/biomes";
import { loadMunicipios, municipioMeta, type Municipio } from "@/lib/ibge";
import { useLoad } from "@/lib/use-load";
import { fmt, fmt1, fmt2 } from "@/lib/format";
import { circleRadiusM, haToKm2, km2ToHa, parseArea, PITCH, PITCH_HA, pitches, squareSideM } from "@/lib/units";

const PRESETS = [
  { id: "rad", label: "Desmatamento no Brasil, 2025", ha: INDICATORS.radBrasil2025.value, ind: INDICATORS.radBrasil2025 },
  { id: "prodes", label: "PRODES Amazônia Legal, 2026", ha: km2ToHa(INDICATORS.prodes2026.value), ind: INDICATORS.prodes2026 },
  { id: "pantanal", label: "Desmatamento no Pantanal, 2025", ha: 12_260, ind: { ...INDICATORS.radBrasil2025, quality: "observed" as const } },
  { id: "fogo", label: "Área queimada no Brasil, 2025", ha: INDICATORS.fogoBrasil2025.value, ind: INDICATORS.fogoBrasil2025 },
];

const DEFAULT_REF = { id: 3550308, nome: "São Paulo", uf: "SP" };

/**
 * A Dimensão da Perda: an area becomes pitches, a square and a circle, and is drawn
 * next to a municipality the reader knows. Shapes are scaled by area (side
 * grows with the square root), never by side.
 */
export function DimensionTool() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const presetId = params.get("p") ?? (params.get("ha") ? "" : "rad");
  const preset = PRESETS.find((p) => p.id === presetId) ?? null;
  const [unit, setUnit] = useState<"ha" | "km2">("ha");
  const [text, setText] = useState(params.get("ha") ?? "");
  const typed = parseArea(text);
  const ha = preset ? preset.ha : typed === null ? null : unit === "ha" ? typed : km2ToHa(typed);
  const refId = Number(params.get("ref")) || DEFAULT_REF.id;
  const [index, setIndex] = useState<Municipio[] | null>(null);
  const [edu, setEdu] = useState(false);
  useEffect(() => {
    loadMunicipios().then(setIndex, () => setIndex([]));
  }, []);
  const ref = useMemo(() => index?.find((m) => m.id === refId) ?? DEFAULT_REF, [index, refId]);
  const meta = useLoad(`meta:${refId}`, (s) => municipioMeta(refId, s));
  const refHa = meta.status === "ready" ? km2ToHa(meta.value.areaKm2) : null;

  const set = (patch: Record<string, string | null>) => {
    const q = new URLSearchParams(params.toString());
    for (const [k, v] of Object.entries(patch)) {
      if (v === null) q.delete(k);
      else q.set(k, v);
    }
    router.replace(`${pathname}?${q}`, { scroll: false });
  };

  const big = Math.max(ha ?? 0, refHa ?? 0) || 1;
  const side = (a: number) => Math.sqrt(a / big) * 100;

  return (
    <div className="mx-auto mt-10 max-w-[88rem] px-4 sm:px-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <div className="panel min-w-0 p-5 sm:p-6">
          <fieldset className="min-w-0">
            <legend className="meta text-muted-foreground">Escolha uma área</legend>
            <div className="mt-3 grid gap-2">
              {PRESETS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  aria-pressed={p.id === presetId}
                  onClick={() => set({ p: p.id, ha: null })}
                  className="flex items-center justify-between gap-3 rounded-lg border border-border bg-card px-4 py-3 text-left hover:border-musgo aria-pressed:border-folha aria-pressed:ring-1 aria-pressed:ring-folha"
                >
                  <span className="min-w-0">{p.label}</span>
                  <span className="shrink-0 font-mono text-sm tabular text-muted-foreground">{fmt(p.ha)} ha</span>
                </button>
              ))}
            </div>
          </fieldset>
          <div className="mt-5 border-t border-border pt-5">
            <label htmlFor="area" className="meta text-muted-foreground">Ou digite uma área</label>
            <div className="mt-2 flex gap-2">
              <input
                id="area"
                inputMode="decimal"
                value={text}
                onChange={(e) => {
                  setText(e.target.value);
                  if (presetId) set({ p: "" });
                }}
                placeholder="Ex.: 1.500"
                aria-invalid={text !== "" && typed === null}
                aria-describedby="area-erro"
                className="h-11 min-w-0 flex-1 rounded-lg border border-input bg-card px-3 font-mono tabular"
              />
              <div role="radiogroup" aria-label="Unidade" className="flex rounded-lg border border-input bg-card p-1">
                {(["ha", "km2"] as const).map((u) => (
                  <button key={u} type="button" role="radio" aria-checked={unit === u} onClick={() => setUnit(u)} className="rounded-md px-3 text-sm aria-checked:bg-folha aria-checked:text-primary-foreground">
                    {u === "ha" ? "ha" : "km²"}
                  </button>
                ))}
              </div>
            </div>
            <p id="area-erro" className="mt-2 min-h-5 text-sm text-brasa" aria-live="polite">
              {text !== "" && typed === null ? "Digite um número maior ou igual a zero." : ""}
            </p>
          </div>
          <div className="mt-2 border-t border-border pt-5">
            <MunicipioPicker onSelect={(m) => set({ ref: String(m.id) })} label="Comparar com o município" placeholder={`Comparar com: ${ref.nome} (${ref.uf})`} />
          </div>
        </div>

        <div className="panel flex min-w-0 flex-col p-5 sm:p-6">
          {ha === null ? (
            <Notice kind="info">Escolha uma área ou digite um valor para ver o tamanho.</Notice>
          ) : (
            <>
              <p className="meta text-folha">{preset ? preset.label : "Área digitada"}</p>
              <p className="mt-2 font-serif text-[clamp(2.6rem,5vw,4rem)] leading-none tabular">{fmt(ha)} ha</p>
              <p className="meta mt-1 text-muted-foreground">{fmt2(haToKm2(ha))} km²</p>
              <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-border pt-5 sm:grid-cols-3">
                <div>
                  <dt className="meta text-muted-foreground">Campos de futebol</dt>
                  <dd className="mt-1 font-serif text-3xl tabular">{fmt(pitches(ha))}</dd>
                </div>
                <div>
                  <dt className="meta text-muted-foreground">Quadrado de lado</dt>
                  <dd className="mt-1 font-serif text-3xl tabular">{squareSideM(ha) >= 1000 ? `${fmt1(squareSideM(ha) / 1000)} km` : `${fmt(squareSideM(ha))} m`}</dd>
                </div>
                <div>
                  <dt className="meta text-muted-foreground">Círculo de raio</dt>
                  <dd className="mt-1 font-serif text-3xl tabular">{circleRadiusM(ha) >= 1000 ? `${fmt1(circleRadiusM(ha) / 1000)} km` : `${fmt(circleRadiusM(ha))} m`}</dd>
                </div>
              </dl>
              <figure className="mt-6">
                <svg viewBox="0 0 220 110" className="h-auto w-full" role="img" aria-label={`Quadrados em escala de área: ${fmt(ha)} hectares e o município de ${ref.nome}`}>
                  <rect x={5} y={105 - side(ha)} width={side(ha)} height={side(ha)} fill="var(--brasa)" fillOpacity={0.18} stroke="var(--brasa)" strokeWidth={0.8} />
                  {refHa !== null && <rect x={115} y={105 - side(refHa)} width={side(refHa)} height={side(refHa)} fill="var(--musgo)" fillOpacity={0.25} stroke="var(--folha)" strokeWidth={0.8} />}
                </svg>
                <figcaption className="mt-2 grid grid-cols-2 gap-4 text-sm">
                  <span><span className="mr-1.5 inline-block size-2.5 bg-brasa/40" aria-hidden />A área escolhida</span>
                  <span>
                    <span className="mr-1.5 inline-block size-2.5 bg-musgo/50" aria-hidden />
                    {ref.nome} ({ref.uf}){refHa !== null && `: ${fmt(refHa)} ha`}
                  </span>
                </figcaption>
              </figure>
              {refHa !== null && (
                <p className="mt-5 font-serif text-2xl leading-snug">
                  {ha >= refHa ? `${fmt1(ha / refHa)} vezes a área de ${ref.nome}.` : `${fmt1((ha / refHa) * 100)}% da área de ${ref.nome}.`}
                </p>
              )}
              <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
                {preset ? <SourceLine sourceId={preset.ind.sourceId} url={preset.ind.url} period={preset.ind.period} /> : <span className="meta text-muted-foreground">Valor digitado por você</span>}
                {preset && <QualityTag quality={preset.ind.quality} />}
              </div>
            </>
          )}
        </div>
      </div>

      <div className="mt-6">
        <button type="button" aria-expanded={edu} onClick={() => setEdu((e) => !e)} className="btn btn-outline">
          <GraduationCap className="size-4" aria-hidden /> {edu ? "Esconder as contas" : "Modo educação: mostrar as contas"}
        </button>
        {edu && ha !== null && (
          <ol className="panel mt-4 grid gap-3 p-5 font-mono text-sm leading-relaxed sm:p-6">
            <li>1 ha = 10.000 m² · 1 km² = 100 ha</li>
            <li>Campo = {PITCH.length} m × {PITCH.width} m = {fmt(PITCH.length * PITCH.width)} m² = {fmt2(PITCH_HA)} ha</li>
            <li>Campos = {fmt(ha)} ÷ {fmt2(PITCH_HA)} = {fmt(pitches(ha))}</li>
            <li>Lado do quadrado = √({fmt(ha)} × 10.000 m²) = {fmt(squareSideM(ha))} m</li>
            <li>Raio do círculo = √({fmt(ha)} × 10.000 m² ÷ π) = {fmt(circleRadiusM(ha))} m</li>
            <li className="font-sans text-muted-foreground">As figuras crescem pela área: dobrar a área multiplica o lado por √2 ≈ 1,41, não por 2.</li>
          </ol>
        )}
      </div>

      <p className="mt-6 max-w-3xl text-sm text-muted-foreground">
        Comparações de tamanho ajudam a sentir a escala, mas a área perdida não é um bloco único: ela se espalha em milhares de polígonos por {BIOMES.length} biomas.
      </p>
    </div>
  );
}
