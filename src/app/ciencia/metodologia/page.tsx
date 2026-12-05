import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro, Section } from "@/components/layout/page-intro";
import { Related } from "@/components/terra/related";
import { QualityTag } from "@/components/terra/source-line";
import { socialMeta } from "@/lib/site";

const TITLE = "Metodologia: como o Gatoterra calcula e mostra cada número";
const DESC = "Fórmulas, unidades, estados de qualidade dos dados e o contrato científico do Gatoterra: sem dado não é zero, foco não é incêndio, estimativa é marcada como estimativa.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  alternates: { canonical: "/ciencia/metodologia/" },
  ...socialMeta({ title: TITLE, description: DESC, path: "/ciencia/metodologia/" }),
};

const FORMULAS = [
  ["Conversão de área", "1 km² = 100 ha · 1 ha = 10.000 m²", "Nenhum arredondamento antes do último passo."],
  ["Campo de futebol", "campos = área_ha ÷ 0,714", "Campo de referência de 105 × 68 m (recomendação da FIFA). Campos reais variam."],
  ["Quadrado e círculo", "lado = √(área_m²) · raio = √(área_m² ÷ π)", "As figuras crescem pela área, não pelo lado."],
  ["Proporção", "100 × parte ÷ total", "Com total ausente ou zero, o resultado é “não calculável”, nunca zero."],
  ["Variação relativa", "100 × (final − inicial) ÷ inicial", "Só para inicial maior que zero."],
  ["Ritmo médio", "área do período ÷ segundos reais do período", "Usado no Relógio da Floresta. É escala, não contagem ao vivo."],
  ["Focos por janela", "contagem de linhas dos CSV diários do INPE com data/hora UTC dentro da janela", "Todos os satélites somados; o mesmo fogo pode aparecer mais de uma vez."],
];

const CONTRACT = [
  ["Sem dado não é zero", "Uma lacuna aparece como lacuna em tela, gráfico, tabela e CSV."],
  ["Foco de calor não é incêndio", "Também não é área queimada nem prova de causa ou ilegalidade."],
  ["Alerta não é taxa anual", "Alertas de curto prazo e taxas consolidadas medem coisas diferentes e não se somam."],
  ["Bioma não é Amazônia Legal", "Um é recorte ecológico; o outro, administrativo. O site diz qual está usando."],
  ["Fonte, período e unidade sempre à vista", "Cada número aponta para a publicação original e para a data em que foi consultado ou revisado."],
  ["Estimativa é marcada", "Valores de modelo ou preliminares levam o selo de estimativa."],
  ["Imagem ilustra, não mede", "Pares de satélite mostram o padrão da paisagem; a medição está na fonte citada."],
  ["Nenhuma localização pessoal", "O perfil de território usa o código IBGE do município, escolhido por você."],
];

export default function Page() {
  return (
    <>
      <PageIntro
        crumbs={[
          { href: "/ciencia/", label: "Ciência" },
          { href: "/ciencia/metodologia/", label: "Metodologia" },
        ]}
        eyebrow="Ciência · Como sabemos"
        title="Metodologia"
        lead="O Gatoterra não produz dados novos: reúne, converte e explica dados públicos. Esta página mostra exatamente o que fazemos com eles."
      />

      <Section id="contrato" kicker="Contrato científico" title="Oito regras que nenhuma tela quebra">
        <ol className="grid gap-px overflow-hidden rounded-xl border border-border bg-border md:grid-cols-2">
          {CONTRACT.map(([t, d], i) => (
            <li key={t} className="grid grid-cols-[2.5rem_1fr] gap-3 bg-card p-5">
              <span className="meta pt-1.5 text-folha">{String(i + 1).padStart(2, "0")}</span>
              <span>
                <span className="font-serif text-2xl">{t}</span>
                <span className="mt-1 block text-sm leading-relaxed text-muted-foreground">{d}</span>
              </span>
            </li>
          ))}
        </ol>
      </Section>

      <Section id="qualidade" kicker="Estados do dado" title="Cada valor diz de onde vem">
        <dl className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {(
            [
              ["observed", "Medido ou publicado como dado consolidado pela fonte."],
              ["estimated", "Saída de modelo ou estimativa preliminar, que pode ser revisada."],
              ["missing", "A fonte não cobre este recorte ou não respondeu. Nunca vira zero."],
              ["stale", "A fonte não foi atualizada no prazo esperado. O valor antigo fica com a data."],
            ] as const
          ).map(([q, d]) => (
            <div key={q} className="panel p-5">
              <dt>
                <QualityTag quality={q} />
              </dt>
              <dd className="mt-3 text-sm leading-relaxed text-muted-foreground">{d}</dd>
            </div>
          ))}
        </dl>
      </Section>

      <Section id="formulas" kicker="Fórmulas" title="As contas, por extenso">
        <div className="overflow-x-auto rounded-xl border border-border">
          <table className="w-full min-w-[44rem] border-collapse bg-card text-left">
            <thead>
              <tr className="meta text-muted-foreground">
                <th scope="col" className="p-4 font-normal">Cálculo</th>
                <th scope="col" className="p-4 font-normal">Fórmula</th>
                <th scope="col" className="p-4 font-normal">Cuidado</th>
              </tr>
            </thead>
            <tbody>
              {FORMULAS.map(([n, f, c]) => (
                <tr key={n} className="border-t border-border align-top">
                  <th scope="row" className="p-4 font-serif text-xl font-normal">{n}</th>
                  <td className="p-4 font-mono text-sm">{f}</td>
                  <td className="p-4 text-sm text-muted-foreground">{c}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section id="fluxo" kicker="Do dado à página" title="Ao vivo ou curado">
        <div className="grid gap-4 md:grid-cols-3">
          <div className="panel p-5">
            <p className="meta text-folha">Ao vivo</p>
            <p className="mt-3 leading-relaxed">Focos do INPE, ar e vento do Open-Meteo, limites do IBGE e espécies do GBIF saem do seu navegador direto para a fonte. Não passam por servidor nosso.</p>
          </div>
          <div className="panel p-5">
            <p className="meta text-folha">Curado</p>
            <p className="mt-3 leading-relaxed">Taxas anuais (MapBiomas, PRODES) vêm de relatórios oficiais, revisadas à mão, com data de publicação e link para o documento.</p>
          </div>
          <div className="panel p-5">
            <p className="meta text-folha">Na publicação do site</p>
            <p className="mt-3 leading-relaxed">Índice de municípios, desenho simplificado dos biomas e imagens de satélite são gerados por scripts abertos no repositório.</p>
          </div>
        </div>
        <p className="mt-6 text-muted-foreground">
          Todas as fontes, licenças e limites estão em <Link href="/ciencia/fontes/" className="link text-folha">Fontes</Link>. Os termos que mudam a leitura de um número estão no <Link href="/ciencia/glossario/" className="link text-folha">Glossário</Link>.
        </p>
      </Section>
      <Related slugs={["fontes", "glossario", "relogio"]} />
    </>
  );
}
