import type { Metadata } from "next";
import { ArrowUpRight } from "lucide-react";
import { PageIntro } from "@/components/layout/page-intro";
import { Related } from "@/components/terra/related";
import { SOURCES } from "@/content/sources";
import { fmtDate } from "@/lib/format";
import { SITE, socialMeta } from "@/lib/site";

const TITLE = "Fontes e licenças dos dados do Gatoterra";
const DESC = "INPE, MapBiomas, IBGE, NASA, Open-Meteo, GBIF e ICMBio: o que cada fonte cobre, como o site usa, a licença e os limites de cada dado.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  alternates: { canonical: "/ciencia/fontes/" },
  ...socialMeta({ title: TITLE, description: DESC, path: "/ciencia/fontes/" }),
};

export default function Page() {
  return (
    <>
      <PageIntro
        crumbs={[
          { href: "/ciencia/", label: "Ciência" },
          { href: "/ciencia/fontes/", label: "Fontes" },
        ]}
        eyebrow={`Ciência · Revisado em ${fmtDate(SITE.dataReviewedAt)}`}
        title="Fontes"
        lead="Os dados pertencem às instituições que os produzem. Aqui está o que usamos de cada uma, com licença, cobertura e o que o dado não diz."
      />
      <ol className="mx-auto mt-12 grid max-w-[88rem] gap-4 px-4 sm:px-6">
        {SOURCES.map((s) => (
          <li key={s.id} id={s.id} className="panel grid scroll-mt-28 gap-5 p-5 sm:p-6 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
            <div>
              <p className="meta text-folha">
                {s.institution} · {s.mode}
              </p>
              <h2 className="mt-2 font-serif text-[1.9rem] leading-tight">{s.product}</h2>
              <a href={s.url} target="_blank" rel="noopener noreferrer" className="link mt-3 inline-flex items-center gap-1 text-sm text-folha">
                {new URL(s.url).host} <ArrowUpRight className="size-3.5" aria-hidden />
              </a>
            </div>
            <dl className="grid gap-4 text-sm sm:grid-cols-2">
              <div>
                <dt className="meta text-muted-foreground">Como usamos</dt>
                <dd className="mt-1 leading-relaxed">{s.use}</dd>
              </div>
              <div>
                <dt className="meta text-muted-foreground">O que não diz</dt>
                <dd className="mt-1 leading-relaxed">{s.limits}</dd>
              </div>
              <div>
                <dt className="meta text-muted-foreground">Cobertura</dt>
                <dd className="mt-1">{s.coverage}</dd>
              </div>
              <div>
                <dt className="meta text-muted-foreground">Licença</dt>
                <dd className="mt-1">{s.license}</dd>
              </div>
            </dl>
          </li>
        ))}
      </ol>
      <Related slugs={["metodologia", "glossario", "focos"]} />
    </>
  );
}
