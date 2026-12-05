"use client";

import Link from "next/link";
import { ArrowRight, RotateCw } from "lucide-react";
import { BrazilMap } from "@/components/terra/brazil-map";
import { FocosGrid, FocosGridLegend } from "@/components/terra/focos-grid";
import { Notice, Skeleton } from "@/components/terra/notice";
import { SourceLine } from "@/components/terra/source-line";
import { useFocos } from "@/components/terra/use-focos";
import { countBy } from "@/lib/inpe";
import { fmt, fmtDateTimeBr } from "@/lib/format";

/** Home: a light national map of the last 24 h, with a text summary. */
export function LiveFocos() {
  const { state, retry } = useFocos(24);
  const focos = state.status === "ready" ? state.data.focos : [];
  const byBiome = countBy(focos, (f) => f.bioma);
  const byUf = countBy(focos, (f) => f.uf).slice(0, 3);
  const max = (() => {
    if (!focos.length) return 1;
    return Math.max(...countBy(focos, (f) => `${Math.round(f.lat * 4)}:${Math.round(f.lon * 4)}`).map(([, n]) => n));
  })();

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:items-center">
      <div className="panel relative p-4 sm:p-6">
        <BrazilMap title="Mapa do Brasil com os focos de calor das últimas 24 horas agrupados em quadrados">
          {state.status === "ready" && <FocosGrid focos={focos} />}
        </BrazilMap>
        {state.status === "loading" && <p className="meta absolute top-5 left-5 text-muted-foreground">Consultando o INPE…</p>}
        <div className="mt-3">{state.status === "ready" && <FocosGridLegend max={Math.max(1, max)} />}</div>
      </div>
      <div>
        {state.status === "loading" && (
          <div className="grid gap-3" aria-busy="true">
            <Skeleton className="h-24 w-56" />
            <Skeleton className="h-5 w-full max-w-md" />
            <Skeleton className="h-5 w-3/4 max-w-sm" />
            <span className="sr-only">Estamos consultando os registros do INPE…</span>
          </div>
        )}
        {state.status === "error" && (
          <Notice
            kind="error"
            action={
              <button type="button" onClick={retry} className="btn btn-outline h-9 px-3 text-sm">
                <RotateCw className="size-4" aria-hidden /> Tentar de novo
              </button>
            }
          >
            {state.message}
          </Notice>
        )}
        {state.status === "ready" && (
          <>
            <p className="font-serif text-[clamp(4rem,9vw,6.5rem)] leading-none tabular">{fmt(focos.length)}</p>
            <p className="mt-2 text-lg">focos de calor detectados por satélites no Brasil nas últimas 24 horas.</p>
            <p className="mt-4 leading-relaxed text-muted-foreground">
              {byBiome.length > 0 ? (
                <>
                  {byBiome
                    .slice(0, 3)
                    .map(([b, n]) => `${b}: ${fmt(n)}`)
                    .join(" · ")}
                  . Estados com mais detecções: {byUf.map(([uf, n]) => `${uf} (${fmt(n)})`).join(", ")}.
                </>
              ) : (
                "Nenhum registro disponível neste recorte. Isso não confirma ausência de fogo."
              )}
            </p>
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
              Um foco é um pixel quente visto em uma passagem de satélite: não é um incêndio, nem área queimada. Vários satélites podem ver o mesmo fogo.
            </p>
            <SourceLine
              className="mt-5"
              sourceId="inpe-queimadas"
              period="últimas 24 h"
              extra={state.data.latest ? `última detecção ${fmtDateTimeBr(new Date(state.data.latest))}` : undefined}
            />
            <Link href="/monitor/focos/" className="btn btn-primary mt-6 pr-1">
              Abrir Terra em Chamas
              <span className="btn-cap">
                <ArrowRight className="size-4" aria-hidden />
              </span>
            </Link>
          </>
        )}
      </div>
    </div>
  );
}
