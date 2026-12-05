import type { Metadata } from "next";
import { PageIntro, Section } from "@/components/layout/page-intro";
import { socialMeta } from "@/lib/site";

const TITLE = "Privacidade";
const DESC = "O Gatoterra não tem conta, não rastreia e não pede sua localização. Veja o que fica no seu aparelho e quais serviços seu navegador consulta.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  alternates: { canonical: "/privacidade/" },
  ...socialMeta({ title: TITLE, description: DESC, path: "/privacidade/" }),
};

const CALLS = [
  ["INPE (dataserver-coids.inpe.br)", "arquivos diários de focos de calor"],
  ["IBGE (servicodados.ibge.gov.br)", "metadados e limite do município escolhido"],
  ["Open-Meteo", "qualidade do ar e vento no centro do município escolhido"],
  ["GBIF (api.gbif.org)", "espécies registradas no retângulo do município"],
  ["Fotos de espécies (iNaturalist e outros)", "imagens de licença aberta exibidas com crédito"],
  ["SeeB (seeb-widget.pages.dev)", "painel de acessibilidade"],
];

export default function Page() {
  return (
    <>
      <PageIntro crumbs={[{ href: "/privacidade/", label: "Privacidade" }]} eyebrow="Seus dados" title="Privacidade" lead="Sem conta, sem anúncios, sem rastreamento e sem pedir sua localização." />
      <Section id="aparelho" title="O que fica no seu aparelho">
        <p className="max-w-2xl text-lg leading-relaxed">
          Só a lista de até 10 territórios que você guardar em Meu Território, no armazenamento local do navegador (chave <code className="font-mono text-base">gatoterra.territorios</code>). Ela nunca sai do aparelho. Limpar os dados do site apaga a lista.
        </p>
      </Section>
      <Section id="consultas" title="O que seu navegador consulta">
        <p className="max-w-2xl text-muted-foreground">O site é estático. As consultas saem do seu navegador direto para as fontes, que recebem o endereço IP como em qualquer visita a um site.</p>
        <ul className="mt-6 grid gap-px overflow-hidden rounded-xl border border-border bg-border md:grid-cols-2">
          {CALLS.map(([s, d]) => (
            <li key={s} className="bg-card p-5">
              <p className="font-medium">{s}</p>
              <p className="mt-1 text-sm text-muted-foreground">{d}</p>
            </li>
          ))}
        </ul>
        <p className="mt-6 max-w-2xl text-muted-foreground">Links compartilhados levam apenas o código IBGE do município e os filtros escolhidos.</p>
      </Section>
    </>
  );
}
