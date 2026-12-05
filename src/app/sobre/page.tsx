import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { PageIntro, Section } from "@/components/layout/page-intro";
import { Guardian } from "@/components/mascot/guardian";
import { SITE, socialMeta } from "@/lib/site";

const TITLE = "Sobre o Gatoterra";
const DESC = "Um arquivo vivo da natureza brasileira, feito com dados abertos e um gato guardião. Parte do Gatolab: Gatélite observa, Gatlas descobre, Gatoterra preserva.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  alternates: { canonical: "/sobre/" },
  ...socialMeta({ title: TITLE, description: DESC, path: "/sobre/" }),
};

export default function Page() {
  return (
    <>
      <PageIntro
        crumbs={[{ href: "/sobre/", label: "Sobre" }]}
        eyebrow="O projeto"
        title="A Terra tem memória."
        lead="O Gatoterra transforma dados públicos sobre fogo, desmatamento, ar e biodiversidade em experiências que qualquer pessoa entende, sem perder o rigor de quem produziu o dado."
        aside={<Guardian mood="idle" outline className="-mb-6 size-44 sm:size-56" />}
      />
      <Section id="por-que" kicker="Por quê" title="Entender antes de opinar">
        <div className="grid gap-6 text-lg leading-relaxed md:grid-cols-2">
          <p>
            Os números ambientais do Brasil são públicos, mas chegam espalhados em portais técnicos, PDFs e tabelas. O Gatoterra junta as fontes, mostra cada número com período, unidade e origem, e explica o que ele não diz.
          </p>
          <p className="text-muted-foreground">
            Não é um sistema oficial de alerta nem de fiscalização. Para emergências, ligue para a Defesa Civil (199) ou os Bombeiros (193). Para denúncias ambientais, procure o Ibama ou o órgão ambiental do seu estado.
          </p>
        </div>
      </Section>
      <Section id="gatolab" kicker="Parte do Gatolab" title="Um universo de ciência aberta">
        <ul className="grid gap-4 md:grid-cols-3">
          {[
            ["Gatélite", "Observe", "https://gatelite.vercel.app", "A Terra de hoje, vista de cima.", "/brand/gatolab/gatelite.svg"],
            ["Gatlas", "Descubra", "https://gatlas-explorer.vercel.app", "Um pequeno explorador em um mundo infinito.", "/brand/gatolab/gatlas.svg"],
            ["Gatoterra", "Preserve", "/", "A natureza que ainda dá tempo de proteger.", "/brand/gatoterra-mark.svg"],
          ].map(([n, v, u, d, mark]) => (
            <li key={n} className={n === "Gatoterra" ? "forest rounded-xl p-6" : "panel p-6"}>
              <div className="flex items-center justify-between gap-3">
                <p className={`meta ${n === "Gatoterra" ? "text-broto" : "text-folha"}`}>{v}</p>
                {/* eslint-disable-next-line @next/next/no-img-element -- static SVG marks */}
                <img src={mark} alt="" width={44} height={44} className="size-11 rounded-xl shadow-sm" />
              </div>
              <p className={`mt-2 font-serif text-4xl ${n === "Gatoterra" ? "text-papel" : ""}`}>{n}</p>
              <p className={`mt-2 ${n === "Gatoterra" ? "text-papel/80" : "text-muted-foreground"}`}>{d}</p>
              {u !== "/" && (
                <a href={u} target="_blank" rel="noopener noreferrer" className="link mt-4 inline-flex items-center gap-1 text-sm text-folha">
                  {new URL(u).host} <ArrowUpRight className="size-3.5" aria-hidden />
                </a>
              )}
            </li>
          ))}
        </ul>
        <a href={SITE.lab.url} target="_blank" rel="noopener noreferrer" className="btn btn-outline mt-6">
          Conhecer o Gatolab <ArrowUpRight className="size-4" aria-hidden />
        </a>
      </Section>
      <Section id="acessibilidade" kicker="Para todo mundo" title="Acessibilidade">
        <ul className="grid gap-3 md:grid-cols-2">
          {[
            "Todo mapa e gráfico tem tabela ou texto equivalente para leitores de tela.",
            "Cor nunca é o único sinal: estados de dado têm ícone e palavra.",
            "Navegação completa pelo teclado, foco visível e atalho Ctrl+K para buscar.",
            "Animações respeitam a preferência de movimento reduzido do sistema.",
            "Contraste de texto AA em todo o site, só tema claro.",
            "Painel SeeB em todas as páginas: texto ampliado, espaçamento, contraste alto, leitor de voz e filtros de daltonismo.",
          ].map((t) => (
            <li key={t} className="panel p-5 leading-relaxed">{t}</li>
          ))}
        </ul>
        <p className="mt-6 text-muted-foreground">
          Encontrou uma barreira?{" "}
          <a className="link text-folha" href={`${SITE.repo}/issues`} target="_blank" rel="noopener noreferrer">Abra uma issue no GitHub</a>.
        </p>
      </Section>
      <Section id="codigo" kicker="Código aberto" title="Feito à vista">
        <p className="max-w-2xl text-lg leading-relaxed">
          Código sob licença MIT. Dados de terceiros seguem as licenças de cada fonte, listadas em <Link href="/ciencia/fontes/" className="link text-folha">Fontes</Link>.
        </p>
        <a href={SITE.repo} target="_blank" rel="noopener noreferrer" className="btn btn-primary mt-6">
          Ver no GitHub <ArrowUpRight className="size-4" aria-hidden />
        </a>
      </Section>
    </>
  );
}
