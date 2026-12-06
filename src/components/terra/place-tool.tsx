"use client";

import { useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Guardian } from "@/components/mascot/guardian";
import { MunicipioPicker } from "@/components/terra/municipio-picker";
import { Notice, Skeleton } from "@/components/terra/notice";
import { loadMunicipios, municipioMeta, type Municipio, type MunicipioMeta } from "@/lib/ibge";
import { useLoad } from "@/lib/use-load";

export interface Suggestion {
  id: number;
  nome: string;
  uf: string;
}

/**
 * The municipality shell every place-based tool shares: picker, suggestions,
 * `?ibge=` in the URL (shareable, no location asked), and IBGE metadata.
 */
export function PlaceTool({
  suggestions,
  placeholder,
  intro,
  children,
}: {
  suggestions: Suggestion[];
  placeholder: string;
  intro: React.ReactNode;
  children: (mun: Municipio, meta: MunicipioMeta) => React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const ibge = Number(params.get("ibge")) || 0;
  const [index, setIndex] = useState<Municipio[] | null>(null);
  useEffect(() => {
    loadMunicipios().then(setIndex, () => setIndex([]));
  }, []);
  const mun = useMemo(() => index?.find((m) => m.id === ibge) ?? null, [index, ibge]);
  const select = (id: number) => router.replace(`${pathname}?ibge=${id}`, { scroll: false });

  return (
    <div className="mx-auto mt-10 max-w-[88rem] px-4 sm:px-6">
      <MunicipioPicker onSelect={(m) => select(m.id)} size="lg" label="Escolha um município" placeholder={placeholder} autoFocus={!ibge} />
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span className="meta text-muted-foreground">Experimente</span>
        {suggestions.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => select(s.id)}
            aria-pressed={s.id === ibge}
            className="rounded-full border border-border bg-card px-3 py-1.5 text-sm hover:border-musgo aria-pressed:border-folha aria-pressed:bg-folha aria-pressed:text-primary-foreground"
          >
            {s.nome} <span className="opacity-70">· {s.uf}</span>
          </button>
        ))}
      </div>
      {!ibge && (
        <div className="mt-12 grid gap-8 lg:grid-cols-[auto_1fr] lg:items-center">
          <Guardian mood="looking" className="size-36" />
          <p className="max-w-2xl text-[clamp(1.8rem,3.4vw,2.6rem)] leading-tight">{intro}</p>
        </div>
      )}
      {ibge > 0 && index && !mun && <Notice kind="error" className="mt-8">Não encontramos o código IBGE {ibge}.</Notice>}
      {mun && <WithMeta key={mun.id} mun={mun}>{children}</WithMeta>}
    </div>
  );
}

function WithMeta({ mun, children }: { mun: Municipio; children: (mun: Municipio, meta: MunicipioMeta) => React.ReactNode }) {
  const meta = useLoad(`meta:${mun.id}`, (s) => municipioMeta(mun.id, s));
  if (meta.status === "error") return <Notice kind="error" className="mt-8">{meta.message}</Notice>;
  if (meta.status === "loading")
    return (
      <div className="mt-10 grid gap-4" aria-busy="true">
        <Skeleton className="h-28 w-full" />
        <Skeleton className="h-80 w-full" />
      </div>
    );
  return <>{children(mun, meta.value)}</>;
}
