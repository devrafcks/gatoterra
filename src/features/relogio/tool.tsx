"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";
import { QualityTag, SourceLine } from "@/components/terra/source-line";
import { CLOCK_RATES } from "@/content/indicators";
import { fmt, fmt1, fmt2 } from "@/lib/format";
import { PITCH_HA, ratePerSecond } from "@/lib/units";
import { cn } from "@/lib/utils";

const COLS = 24;
const ROWS = 10;
const CELLS = COLS * ROWS;

/** A fixed shuffle so the field dissolves in scattered patches, the same on every visit. */
const ORDER = (() => {
  const idx = Array.from({ length: CELLS }, (_, i) => i);
  let seed = 7;
  for (let i = CELLS - 1; i > 0; i--) {
    seed = (seed * 16807) % 2147483647;
    const j = seed % (i + 1);
    [idx[i], idx[j]] = [idx[j], idx[i]];
  }
  const rank = new Array<number>(CELLS);
  idx.forEach((cell, k) => (rank[cell] = k));
  return rank;
})();

function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const on = () => setReduced(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return reduced;
}

const clock = (s: number) => {
  const m = Math.floor(s / 60);
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
};

/**
 * The forest clock: an annual total divided by the real seconds of its period,
 * then replayed from the moment the page opens. It is a simulation with the
 * historical average, labelled as such at all times, never a live count.
 */
export function ClockTool() {
  const [rateId, setRateId] = useState(CLOCK_RATES[0].id);
  const rate = CLOCK_RATES.find((r) => r.id === rateId)!;
  const perSecond = useMemo(() => ratePerSecond(rate.areaHa, rate.start, rate.end), [rate]);
  const secondsPerPitch = PITCH_HA / perSecond;
  const reduced = useReducedMotion();

  const [running, setRunning] = useState(true);
  const [elapsed, setElapsed] = useState(0);
  const base = useRef(0);
  const startedAt = useRef<number | null>(null);

  useEffect(() => {
    if (!running) return;
    startedAt.current = performance.now();
    let raf = 0;
    let timer = 0;
    const tick = () => setElapsed(base.current + (performance.now() - startedAt.current!) / 1000);
    if (reduced) timer = window.setInterval(tick, 1000);
    else {
      let last = 0;
      const loop = (t: number) => {
        if (t - last > 90) {
          last = t;
          tick();
        }
        raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);
    }
    return () => {
      cancelAnimationFrame(raf);
      clearInterval(timer);
      base.current += (performance.now() - startedAt.current!) / 1000;
    };
  }, [running, reduced]);

  const reset = () => {
    base.current = 0;
    startedAt.current = performance.now();
    setElapsed(0);
  };

  const ha = elapsed * perSecond;
  const lostCells = ha / PITCH_HA;
  const field = Math.floor(lostCells / CELLS);
  const inField = lostCells - field * CELLS;

  return (
    <div className="mx-auto mt-10 max-w-[88rem] px-4 sm:px-6">
      <fieldset>
        <legend className="meta text-muted-foreground">Qual série histórica</legend>
        <div className="mt-3 flex flex-wrap gap-2">
          {CLOCK_RATES.map((r) => (
            <button
              key={r.id}
              type="button"
              aria-pressed={r.id === rateId}
              onClick={() => {
                setRateId(r.id);
                reset();
              }}
              className="rounded-full border border-border bg-card px-4 py-2 text-sm hover:border-musgo aria-pressed:border-folha aria-pressed:bg-folha aria-pressed:text-primary-foreground"
            >
              {r.short}
            </button>
          ))}
        </div>
      </fieldset>

      <section aria-labelledby="conta" className="panel mt-6 grid gap-6 p-5 sm:p-7 lg:grid-cols-[1fr_auto] lg:items-center">
        <div>
          <h2 id="conta" className="meta text-folha">A conta, antes da animação</h2>
          <p className="mt-3 font-mono text-[clamp(0.95rem,1.6vw,1.15rem)] leading-relaxed tabular">
            {fmt(rate.areaHa)} ha ÷ {fmt((Date.parse(rate.end) - Date.parse(rate.start)) / 1000)} s ={" "}
            <strong className="font-semibold text-floresta">{fmt2(perSecond * 10_000)} m² por segundo</strong>
          </p>
          <p className="mt-2 text-muted-foreground">
            Na média de {rate.label.toLowerCase()}, um campo de futebol (105 × 68 m) de vegetação nativa a cada {fmt1(secondsPerPitch)} segundos. São {fmt(perSecond * 3600)} ha por hora e {fmt(perSecond * 86_400)} ha por dia.
          </p>
        </div>
        <div className="flex flex-col items-start gap-2 lg:items-end">
          <QualityTag quality={rate.quality} />
          <SourceLine sourceId={rate.sourceId} url={rate.url} extra={rate.citation.split(", ").slice(1).join(", ") || undefined} />
        </div>
      </section>

      <section aria-labelledby="campo" className="forest relative mt-4 overflow-hidden rounded-2xl p-5 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="meta text-broto">Simulação com média histórica · não é contagem ao vivo</p>
            <h2 id="campo" className="mt-3 font-serif text-[clamp(1.6rem,3vw,2.4rem)] leading-tight text-papel">
              Desde que você abriu esta página
            </h2>
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={() => setRunning((r) => !r)} className="btn h-10 border border-papel/30 px-3 text-sm text-papel hover:bg-papel/10">
              {running ? <Pause className="size-4" aria-hidden /> : <Play className="size-4" aria-hidden />}
              {running ? "Pausar" : "Continuar"}
            </button>
            <button type="button" onClick={reset} className="btn h-10 border border-papel/30 px-3 text-sm text-papel hover:bg-papel/10">
              <RotateCcw className="size-4" aria-hidden /> Recomeçar
            </button>
          </div>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_17rem] lg:items-end">
          <div>
            <svg viewBox={`0 0 ${COLS * 10} ${ROWS * 10}`} className="h-auto w-full" aria-hidden>
              {ORDER.map((rank, cell) => {
                const x = (cell % COLS) * 10;
                const y = Math.floor(cell / COLS) * 10;
                const gone = rank < Math.floor(inField);
                const going = rank === Math.floor(inField);
                const fade = going ? 1 - (inField % 1) : gone ? 0 : 1;
                return (
                  <g key={cell}>
                    <rect x={x + 0.8} y={y + 0.8} width={8.4} height={8.4} rx={1} fill="#c9b79a" opacity={0.16} />
                    <rect
                      x={x + 0.8}
                      y={y + 0.8}
                      width={8.4}
                      height={8.4}
                      rx={1}
                      fill={(x + y) % 20 === 0 ? "var(--broto)" : "#5f8a58"}
                      opacity={fade}
                      className={cn(!reduced && "transition-opacity duration-300")}
                    />
                  </g>
                );
              })}
            </svg>
            <p className="meta mt-3 text-papel/70">
              Cada quadrado é um campo de futebol. {field > 0 ? `${field} ${field === 1 ? "campo inteiro já se foi" : "campos inteiros já se foram"}; este é o ${field + 1}º.` : `${CELLS} quadrados por campo.`}
            </p>
          </div>
          <dl className="grid gap-4 text-papel" aria-live="off">
            <div>
              <dt className="meta text-papel/70">Tempo nesta página</dt>
              <dd className="mt-1 font-mono text-2xl tabular">{clock(elapsed)}</dd>
            </div>
            <div>
              <dt className="meta text-papel/70">Na média, vegetação perdida</dt>
              <dd className="mt-1 font-serif text-[3.4rem] leading-none tabular">{fmt(ha * 10_000)} m²</dd>
              <dd className="meta mt-1 text-papel/70">{fmt2(ha)} ha · {fmt1(lostCells)} campos</dd>
            </div>
          </dl>
        </div>
        <p className="sr-only" aria-live="polite">
          {Math.floor(elapsed) % 30 === 0 && elapsed > 1 ? `Em ${Math.floor(elapsed)} segundos, na média histórica, cerca de ${fmt(ha * 10_000)} metros quadrados.` : ""}
        </p>
      </section>

      <div className="mt-6 grid gap-4 md:grid-cols-3">
        {[
          ["É uma média, não um relógio real", "O desmatamento não acontece em ritmo constante: concentra-se em meses secos e em lugares específicos. Dividir o total anual pelos segundos do ano dá uma escala, não um evento."],
          ["Séries diferentes medem coisas diferentes", "O MapBiomas Alerta valida alertas em todos os biomas no ano civil. O PRODES mede corte raso na Amazônia Legal de agosto a julho. Não some nem compare uma com a outra."],
          ["Estimativa é estimativa", "A taxa PRODES 2026 é preliminar e pode mudar quando a consolidada for publicada. Ela aparece marcada como estimativa."],
        ].map(([t, d]) => (
          <div key={t} className="panel p-5">
            <p className="font-serif text-xl">{t}</p>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{d}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
