import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { PageIntro } from "@/components/layout/page-intro";
import { Related } from "@/components/terra/related";
import { CASE_PLACES, FIRE } from "@/content/history";
import { pairImage, PAIRS } from "@/content/pairs";
import { CaseSpark } from "@/features/arquivo/case-charts";
import { fmt } from "@/lib/format";
import { socialMeta } from "@/lib/site";

const TITLE = "Arquivo de Cicatrizes: estudos de caso com fontes primárias";
const DESC = "Cinco paisagens brasileiras documentadas: imagens de satélite de duas épocas, a série de focos do INPE e os alertas DETER de cada lugar, com os arquivos originais.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  alternates: { canonical: "/memoria/arquivo/" },
  ...socialMeta({ title: TITLE, description: DESC, path: "/memoria/arquivo/" }),
};

export default function Page() {
  return (
    <>
      <PageIntro
        crumbs={[
          { href: "/memoria/", label: "Memória" },
          { href: "/memoria/arquivo/", label: "Arquivo de Cicatrizes" },
        ]}
        eyebrow="Memória · Experiência 03"
        title="Arquivo de Cicatrizes"
        lead="Cada lugar tem um processo aberto. Aqui ficam as provas: a imagem de duas épocas, os focos contados ano a ano e os alertas de desmatamento, sempre com o arquivo original ao lado."
      />
      <ul className="mx-auto mt-10 grid max-w-[88rem] gap-4 px-4 sm:px-6 md:grid-cols-2 xl:grid-cols-3">
        {PAIRS.map((p, i) => {
          const fire = FIRE.cases[p.slug] ?? [];
          const peak = fire.indexOf(Math.max(...fire));
          return (
            <li key={p.slug}>
              <Link href={`/memoria/arquivo/${p.slug}/`} className="panel group flex h-full flex-col overflow-hidden transition-colors hover:border-musgo">
                <div className="relative aspect-[16/10] overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={pairImage(p.slug, "after")} alt="" loading="lazy" className="size-full object-cover transition-transform duration-700 group-hover:scale-[1.04]" />
                  <span className="meta absolute top-3 left-3 rounded-full bg-floresta-2/80 px-2.5 py-1 text-[0.62rem] text-papel backdrop-blur">
                    Caso {String(i + 1).padStart(2, "0")} · {p.biomeLabel}
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <h2 className="text-[1.7rem] leading-tight">{p.title}</h2>
                  <p className="mt-1 text-sm text-muted-foreground">{(CASE_PLACES[p.slug] ?? [p.place]).join(" e ")}</p>
                  <div className="mt-4">
                    <CaseSpark slug={p.slug} />
                    <p className="mt-1 flex justify-between text-[0.72rem] text-muted-foreground tabular">
                      <span>{FIRE.years[0]}</span>
                      <span>pico em {FIRE.years[peak]}: {fmt(fire[peak] ?? 0)} focos</span>
                      <span>{FIRE.years.at(-1)}</span>
                    </p>
                  </div>
                  <span className="mt-auto flex items-center gap-1 pt-5 text-sm font-medium text-folha">
                    Abrir o processo <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
                  </span>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
      <Related slugs={["antes-e-depois", "historico-fogo", "alertas"]} />
    </>
  );
}
