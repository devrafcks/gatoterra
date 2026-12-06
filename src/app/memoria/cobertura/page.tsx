import type { Metadata } from "next";
import { PageIntro, Section } from "@/components/layout/page-intro";
import { Notice } from "@/components/terra/notice";
import { Related } from "@/components/terra/related";
import { SourceLine } from "@/components/terra/source-line";
import { generatedLabel, PRODES } from "@/content/history";
import { CoberturaExplorer } from "@/features/cobertura/explorer";
import { socialMeta } from "@/lib/site";

const TITLE = "Memória da Terra: o desmatamento de cada bioma, ano a ano";
const DESC = "Os incrementos de desmatamento do PRODES/INPE nos seis biomas brasileiros, por estado, em áreas protegidas e em qualquer município.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  alternates: { canonical: "/memoria/cobertura/" },
  ...socialMeta({ title: TITLE, description: DESC, path: "/memoria/cobertura/" }),
};

export default function Page() {
  return (
    <>
      <PageIntro
        crumbs={[
          { href: "/memoria/", label: "Memória" },
          { href: "/memoria/cobertura/", label: "Memória da Terra" },
        ]}
        eyebrow="Memória · Experiência 04"
        title="Memória da Terra"
        lead="Desde 1988 o INPE mapeia, ano após ano, cada área de vegetação nativa que deu lugar a outro uso. Esta é a memória dos seis biomas, contada pelo PRODES."
      />
      <div className="mx-auto mt-10 max-w-[88rem] px-4 sm:px-6">
        <CoberturaExplorer />
        <SourceLine className="mt-6" sourceId="inpe-prodes-wfs" unit="km²" extra={`incrementos do painel TerraBrasilis, tabela gerada em ${generatedLabel(PRODES.generatedAt)}`} />
      </div>
      <Section id="leitura" kicker="Leitura" title="O que esta série não diz">
        <ul className="grid gap-3 md:grid-cols-3">
          {[
            ["Incremento não é taxa", "A taxa oficial da Amazônia corrige nuvens e projeta a área; o incremento é a área efetivamente mapeada. Os números podem diferir."],
            ["O início é acumulado", "O primeiro período reúne todo o desmatamento anterior ao mapeamento anual: até 2000 na maioria dos biomas, até 2007 na Amazônia."],
            ["Desmatamento, não degradação", "O PRODES mapeia a remoção completa da vegetação nativa. Fogo, extração seletiva e degradação ficam de fora; a regeneração também."],
          ].map(([t, d]) => (
            <li key={t} className="panel p-5">
              <p className="text-xl">{t}</p>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{d}</p>
            </li>
          ))}
        </ul>
        <Notice kind="info" className="mt-6">
          O ano do PRODES vai de agosto a julho. O período mais recente da Amazônia e do Cerrado é uma estimativa preliminar, revisada quando a taxa é consolidada.
        </Notice>
      </Section>
      <Related slugs={["alertas", "fragmentacao", "relogio"]} />
    </>
  );
}
