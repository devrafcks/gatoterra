"use client";

import Link from "next/link";
import { ArrowRight, Flame } from "lucide-react";
import { Notice } from "@/components/terra/notice";
import { SourceLine } from "@/components/terra/source-line";
import { useFocos } from "@/components/terra/use-focos";
import { fmt, fmtDateTimeBr, fold } from "@/lib/format";

/** Focos in this biome over the last 7 days, with the share of the country's total. */
export function BiomeLiveCount({ inpeName, name }: { inpeName: string; name: string }) {
  const { state, retry } = useFocos(168);
  return (
    <section aria-labelledby="agora" className="panel flex flex-col p-5 sm:p-6">
      <h2 id="agora" className="meta flex items-center gap-2 text-muted-foreground">
        <Flame className="size-3.5 text-brasa" aria-hidden /> Fogo nos últimos 7 dias
      </h2>
      {state.status === "loading" && <Notice kind="loading" compact className="mt-4">Consultando os arquivos do INPE…</Notice>}
      {state.status === "error" && (
        <Notice kind="error" compact className="mt-4" action={<button type="button" className="link text-sm" onClick={retry}>Tentar de novo</button>}>
          {state.message}
        </Notice>
      )}
      {state.status === "ready" &&
        (() => {
          const all = state.data.focos.length;
          const here = state.data.focos.filter((f) => fold(f.bioma) === fold(inpeName)).length;
          return (
            <>
              <p className="mt-4 font-serif text-[4rem] leading-none tabular">{fmt(here)}</p>
              <p className="mt-1">focos de calor no bioma {name}, todos os satélites somados.</p>
              <p className="mt-2 text-sm text-muted-foreground">
                {all > 0 ? `${fmt((here / all) * 100)}% dos ${fmt(all)} registrados no Brasil no mesmo período.` : "Nenhum registro disponível no período."} Um foco não é um incêndio nem área queimada.
              </p>
              <Link href={`/monitor/focos/?bioma=${encodeURIComponent(inpeName)}&janela=168`} className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-folha">
                Ver no mapa <ArrowRight className="size-4" aria-hidden />
              </Link>
              <SourceLine className="mt-auto pt-4" sourceId="inpe-queimadas" period="7 dias" extra={`consultado ${fmtDateTimeBr(new Date(state.data.fetchedAt))}`} />
            </>
          );
        })()}
    </section>
  );
}
