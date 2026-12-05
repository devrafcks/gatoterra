"use client";

import { useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ArrowUpRight, Leaf } from "lucide-react";
import { Guardian } from "@/components/mascot/guardian";
import { MunicipioPicker } from "@/components/terra/municipio-picker";
import { Notice, Skeleton } from "@/components/terra/notice";
import { SourceLine } from "@/components/terra/source-line";
import { GROUPS, loadSpecies, type GroupId } from "@/lib/gbif";
import { loadMunicipios, municipioMeta, type Municipio } from "@/lib/ibge";
import { useLoad } from "@/lib/use-load";
import { fmt, fmtDateTimeBr } from "@/lib/format";

export function SpeciesTool() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const ibge = Number(params.get("ibge")) || 0;
  const group = (GROUPS.find((g) => g.id === params.get("grupo"))?.id ?? "todos") as GroupId;
  const [index, setIndex] = useState<Municipio[] | null>(null);
  useEffect(() => {
    loadMunicipios().then(setIndex, () => setIndex([]));
  }, []);
  const mun = useMemo(() => index?.find((m) => m.id === ibge) ?? null, [index, ibge]);
  const go = (id: number, g: GroupId) => router.replace(`${pathname}?ibge=${id}${g === "todos" ? "" : `&grupo=${g}`}`, { scroll: false });

  return (
    <div className="mx-auto mt-10 max-w-[88rem] px-4 sm:px-6">
      <MunicipioPicker onSelect={(m) => go(m.id, group)} size="lg" label="Escolha um município" placeholder="Escolha um município para ver quem vive por lá" autoFocus={!ibge} />
      {!ibge && (
        <div className="mt-12 grid gap-8 lg:grid-cols-[auto_1fr] lg:items-center">
          <Guardian mood="happy" className="size-36" />
          <p className="max-w-2xl font-serif text-[clamp(1.8rem,3.4vw,2.6rem)] leading-tight">
            Cada território abriga histórias que nem sempre aparecem nos mapas. Escolha um município para conhecer as espécies mais registradas ao redor dele.
          </p>
        </div>
      )}
      {ibge > 0 && index && !mun && <Notice kind="error" className="mt-8">Não encontramos o código IBGE {ibge}.</Notice>}
      {mun && (
        <>
          <div role="tablist" aria-label="Grupo de seres vivos" className="mt-8 flex flex-wrap gap-2">
            {GROUPS.map((g) => (
              <button
                key={g.id}
                type="button"
                role="tab"
                aria-selected={g.id === group}
                onClick={() => go(mun.id, g.id)}
                className="rounded-full border border-border bg-card px-4 py-2 text-sm hover:border-musgo aria-selected:border-folha aria-selected:bg-folha aria-selected:text-primary-foreground"
              >
                {g.label}
              </button>
            ))}
          </div>
          <List key={`${mun.id}:${group}`} mun={mun} group={group} />
        </>
      )}
    </div>
  );
}

function List({ mun, group }: { mun: Municipio; group: GroupId }) {
  const meta = useLoad(`meta:${mun.id}`, (s) => municipioMeta(mun.id, s));
  const bbox = meta.status === "ready" ? meta.value.bbox : null;
  const res = useLoad(bbox ? `sp:${mun.id}:${group}` : null, (s) => loadSpecies(bbox!, group, s));
  const err = meta.status === "error" ? meta.message : res.status === "error" ? res.message : null;
  if (err) return <Notice kind="error" className="mt-8">{err}</Notice>;
  if (res.status !== "ready") {
    return (
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-busy>
        {Array.from({ length: 8 }, (_, i) => (
          <Skeleton key={i} className="aspect-[4/5] w-full" />
        ))}
      </div>
    );
  }
  const { species, total, fetchedAt } = res.value;
  return (
    <section aria-labelledby="sp" className="mt-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-5">
        <h2 id="sp" className="font-serif text-[clamp(1.8rem,3vw,2.6rem)] leading-tight">
          Ao redor de {mun.nome} <span className="text-muted-foreground italic">({mun.uf})</span>
        </h2>
        <p className="meta text-muted-foreground">{fmt(total)} registros no retângulo do município</p>
      </div>
      {species.length === 0 ? (
        <Notice kind="empty" className="mt-6">
          Nenhum registro disponível neste recorte. Isso não significa que não haja vida aqui: significa que ninguém publicou registros no GBIF.
        </Notice>
      ) : (
        <ol className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {species.map((sp, i) => (
            <li key={sp.key} className="panel flex flex-col overflow-hidden">
              <div className="relative aspect-[4/3] bg-papel-2">
                {sp.photo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={sp.photo.url} alt={`${sp.common ?? sp.scientific}, foto de ${sp.photo.credit}`} loading="lazy" className="size-full object-cover" />
                ) : (
                  <div className="grid size-full place-items-center text-musgo">
                    <Leaf className="size-10" aria-hidden />
                    <span className="sr-only">Sem foto de licença aberta</span>
                  </div>
                )}
                <span className="meta absolute top-2 left-2 rounded-full bg-papel/90 px-2 py-0.5 text-floresta">{String(i + 1).padStart(2, "0")}</span>
              </div>
              <div className="flex flex-1 flex-col p-4">
                <p className="font-serif text-2xl leading-tight">{sp.common ?? <i>{sp.scientific}</i>}</p>
                {sp.common && <p className="text-sm text-muted-foreground italic">{sp.scientific}</p>}
                <p className="meta mt-2 text-muted-foreground">
                  {[sp.group, sp.family].filter(Boolean).join(" · ")} · {fmt(sp.records)} registros
                </p>
                <div className="mt-auto flex items-center justify-between gap-2 pt-4">
                  {sp.photo ? (
                    <p className="meta truncate text-[0.62rem] text-muted-foreground" title={`${sp.photo.credit}, ${sp.photo.license}`}>
                      Foto: {sp.photo.page ? <a className="link" href={sp.photo.page} target="_blank" rel="noopener noreferrer">{sp.photo.credit}</a> : sp.photo.credit} · <a className="link" href={sp.photo.licenseUrl} target="_blank" rel="noopener noreferrer">{sp.photo.license}</a>
                    </p>
                  ) : (
                    <span />
                  )}
                  <a href={`https://www.gbif.org/species/${sp.key}`} target="_blank" rel="noopener noreferrer" className="shrink-0 text-folha" aria-label={`${sp.common ?? sp.scientific} no GBIF`}>
                    <ArrowUpRight className="size-4" aria-hidden />
                  </a>
                </div>
              </div>
            </li>
          ))}
        </ol>
      )}
      <div className="mt-6 grid gap-4 md:grid-cols-[1fr_auto] md:items-center">
        <p className="text-sm leading-relaxed text-muted-foreground">
          Contagem de registros no retângulo que envolve o município, não de indivíduos. Registros refletem onde as pessoas observam mais (cidades, trilhas, aves). Não mostramos onde cada espécie foi vista. Status de ameaça: consulte o{" "}
          <a className="link text-folha" href="https://salve.icmbio.gov.br/" target="_blank" rel="noopener noreferrer">SALVE, do ICMBio</a>.
        </p>
        <SourceLine sourceId="gbif" extra={`consultado ${fmtDateTimeBr(new Date(fetchedAt))}`} />
      </div>
    </section>
  );
}
