import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowUpRight } from "lucide-react";
import { PageIntro, Section } from "@/components/layout/page-intro";
import { BeforeAfter } from "@/components/terra/before-after";
import { Related } from "@/components/terra/related";
import { SourceLine } from "@/components/terra/source-line";
import { CASE_PLACES, DETER_CASES, FIRE, generatedLabel } from "@/content/history";
import { GIBS_LAYER, LAYER_LABEL, pairImage, PAIRS } from "@/content/pairs";
import { CaseDeter, CaseFire } from "@/features/arquivo/case-charts";
import { fmt, fmtDate } from "@/lib/format";
import { socialMeta } from "@/lib/site";

export function generateStaticParams() {
  return PAIRS.map((p) => ({ slug: p.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = PAIRS.find((x) => x.slug === slug);
  if (!p) return {};
  const title = `${p.title}: arquivo de cicatrizes`;
  const description = `${p.place}. ${p.summary}`;
  return { title, description, alternates: { canonical: `/memoria/arquivo/${slug}/` }, ...socialMeta({ title, description, path: `/memoria/arquivo/${slug}/` }) };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = PAIRS.find((x) => x.slug === slug);
  if (!p) notFound();
  const i = PAIRS.indexOf(p);
  const fire = FIRE.cases[slug] ?? [];
  const total = fire.reduce((s, v) => s + v, 0);
  const peak = fire.indexOf(Math.max(...fire));
  const deterHa = Object.values(DETER_CASES.cases[slug] ?? {}).reduce((s, v) => s + v, 0) * 100;
  const places = CASE_PLACES[slug] ?? [p.place];
  const [w, s, e, n] = p.bbox;

  const dossier: [string, string][] = [
    ["Lugar", p.place],
    ["Municípios contados", places.join(", ")],
    ["Bioma", p.biomeLabel],
    ["Recorte da imagem", `${Math.abs(s).toFixed(2)}° a ${Math.abs(n).toFixed(2)}° S, ${Math.abs(w).toFixed(2)}° a ${Math.abs(e).toFixed(2)}° O`],
    ["Imagens", `${fmtDate(p.before)} e ${fmtDate(p.after)}, MODIS Terra, ${LAYER_LABEL[p.layer].toLowerCase()}`],
    [`Focos ${FIRE.years[0]}–${FIRE.years.at(-1)}`, `${fmt(total)} (pico em ${FIRE.years[peak]})`],
    ["Área em alerta DETER", `${fmt(deterHa)} ha desde o início da série pública`],
  ];

  const sources = [
    { label: "INPE · focos do satélite de referência, arquivos anuais", url: "https://dataserver-coids.inpe.br/queimadas/queimadas/focos/csv/anual/Brasil_sat_ref/" },
    { label: "INPE · DETER no TerraBrasilis", url: "https://terrabrasilis.dpi.inpe.br/app/dashboard/alerts/legal/amazon/aggregated/" },
    { label: `NASA GIBS · ${GIBS_LAYER[p.layer]}`, url: "https://nasa-gibs.github.io/gibs-api-docs/" },
    p.evidence,
  ];

  return (
    <>
      <PageIntro
        crumbs={[
          { href: "/memoria/", label: "Memória" },
          { href: "/memoria/arquivo/", label: "Arquivo de Cicatrizes" },
          { href: `/memoria/arquivo/${slug}/`, label: p.title },
        ]}
        eyebrow={`Arquivo · Caso ${String(i + 1).padStart(2, "0")} · ${p.biomeLabel}`}
        title={p.title}
        lead={p.summary}
        image={pairImage(slug, "after")}
      />

      <div className="mx-auto mt-10 grid max-w-[88rem] gap-8 px-4 sm:px-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <BeforeAfter pair={p} priority />
        <div>
          <p className="meta text-folha">Ficha do caso</p>
          <dl className="mt-4 divide-y divide-border border-y border-border">
            {dossier.map(([k, v]) => (
              <div key={k} className="grid grid-cols-[9.5rem_1fr] gap-4 py-3 text-sm">
                <dt className="text-muted-foreground">{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-5 leading-relaxed text-muted-foreground">{p.reading}</p>
        </div>
      </div>

      <Section id="fogo" kicker="Prova 1 · fogo" title="Os focos, ano a ano">
        <div className="panel p-5 sm:p-6">
          <CaseFire slug={slug} />
        </div>
        <SourceLine className="mt-3" sourceId="inpe-queimadas-ref" period={`${FIRE.years[0]} a ${FIRE.years.at(-1)}`} unit="focos" extra={places.join(", ")} />
      </Section>

      <Section id="alertas" kicker="Prova 2 · alertas" title="A área em alerta">
        <p className="mb-6 max-w-2xl leading-relaxed text-muted-foreground">
          Soma da área dos alertas DETER dentro destes municípios, de todas as classes: desmatamento, degradação, corte seletivo, mineração e cicatriz de queimada. Alerta não é taxa anual.
        </p>
        <div className="panel p-5 sm:p-6">
          <CaseDeter slug={slug} />
        </div>
        <SourceLine className="mt-3" sourceId="inpe-deter" unit="hectares" extra={`tabela gerada em ${generatedLabel(DETER_CASES.generatedAt)}`} />
      </Section>

      <Section id="fontes" kicker="Fontes primárias" title="Os arquivos originais">
        <ul className="grid gap-3 md:grid-cols-2">
          {sources.map((src) => (
            <li key={src.url}>
              <a href={src.url} target="_blank" rel="noopener noreferrer" className="panel group flex items-center justify-between gap-4 p-5 transition-colors hover:border-musgo">
                <span>{src.label}</span>
                <ArrowUpRight className="size-4 shrink-0 text-folha transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
              </a>
            </li>
          ))}
        </ul>
      </Section>
      <Related slugs={["antes-e-depois", "historico-fogo", "alertas"]} />
    </>
  );
}
