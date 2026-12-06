import type { Metadata } from "next";
import { PageIntro, Section } from "@/components/layout/page-intro";
import { Notice } from "@/components/terra/notice";
import { Related } from "@/components/terra/related";
import { SourceLine } from "@/components/terra/source-line";
import { FIRE, generatedLabel } from "@/content/history";
import { FireCalendar, FireExplorer } from "@/features/historico-fogo/explorer";
import { socialMeta } from "@/lib/site";

const FIRST = FIRE.years[0];
const LAST = FIRE.years.at(-1);
const TITLE = `Histórico do fogo: focos de calor no Brasil de ${FIRST} a ${LAST}`;
const DESC = "A série anual de focos do satélite de referência do INPE, por bioma e por estado, e o calendário do fogo mês a mês.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  alternates: { canonical: "/monitor/historico-fogo/" },
  ...socialMeta({ title: TITLE, description: DESC, path: "/monitor/historico-fogo/", image: "/og/focos.png" }),
};

export default function Page() {
  return (
    <>
      <PageIntro
        crumbs={[
          { href: "/monitor/", label: "Monitor" },
          { href: "/monitor/historico-fogo/", label: "Histórico do fogo" },
        ]}
        eyebrow="Monitor · Experiência 04"
        title="Histórico do fogo"
        lead={`${LAST! - FIRST! + 1} anos de focos de calor contados pelo mesmo critério: um satélite de referência por vez, para que um ano possa ser comparado com outro.`}
      />
      <div className="mx-auto mt-10 max-w-[88rem] px-4 sm:px-6">
        <FireExplorer />
        <SourceLine className="mt-4" sourceId="inpe-queimadas-ref" period={`${FIRST} a ${LAST}`} unit="focos" extra={`tabela gerada em ${generatedLabel(FIRE.generatedAt)}`} />
      </div>

      <Section id="calendario" kicker="Sazonalidade" title="O calendário do fogo">
        <p className="mb-6 max-w-2xl leading-relaxed text-muted-foreground">
          Cada linha é um ano, cada coluna um mês. A estação seca do Brasil central concentra o fogo entre agosto e outubro; anos de seca forte, como 2020 no Pantanal e 2024 em vários biomas, acendem meses inteiros.
        </p>
        <div className="panel p-4 sm:p-6">
          <FireCalendar />
        </div>
      </Section>

      <Section id="limites" kicker="Leitura" title="O que esta série não diz">
        <ul className="grid gap-3 md:grid-cols-3">
          {[
            ["Não é área queimada", "Um foco é um pixel quente. A extensão do que queimou é medida pelo MapBiomas Fogo e pelo produto de área queimada do INPE."],
            ["O satélite mudou", "O INPE trocou o satélite de referência quando o anterior envelheceu. A troca muda a sensibilidade; compare tendências, não diferenças pequenas."],
            ["Ano não é causa", "Mais focos podem vir de seca, de desmatamento recente ou de manejo agrícola. A série mostra quando e onde, não por quê."],
          ].map(([t, d]) => (
            <li key={t} className="panel p-5">
              <p className="text-xl">{t}</p>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{d}</p>
            </li>
          ))}
        </ul>
        <Notice kind="info" className="mt-6">
          O ano em curso não entra na série: só anos completos. Para as últimas horas e semanas, use Terra em Chamas e o Panorama do Fogo.
        </Notice>
      </Section>
      <Related slugs={["panorama", "focos", "arquivo"]} />
    </>
  );
}
