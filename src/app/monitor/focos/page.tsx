import { Suspense } from "react";
import type { Metadata } from "next";
import { PageIntro } from "@/components/layout/page-intro";
import { Related } from "@/components/terra/related";
import { Notice } from "@/components/terra/notice";
import { FocosTool } from "@/features/focos/tool";
import { socialMeta } from "@/lib/site";

const TITLE = "Terra em Chamas: focos de calor no Brasil agora";
const DESC = "Detecções térmicas das últimas 24 horas, 48 horas ou 7 dias, direto dos arquivos do INPE, com filtro por estado, bioma e satélite, linha do tempo e CSV.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  alternates: { canonical: "/monitor/focos/" },
  ...socialMeta({ title: TITLE, description: DESC, path: "/monitor/focos/", image: "/og/focos.png" }),
};

export default function Page() {
  return (
    <>
      <PageIntro
        crumbs={[
          { href: "/monitor/", label: "Monitor" },
          { href: "/monitor/focos/", label: "Terra em Chamas" },
        ]}
        eyebrow="Monitor · Experiência 01"
        title="Terra em Chamas"
        lead="O fogo deixa sinais que podem ser observados do espaço. Aqui estão os registros disponíveis, como o INPE os publica: um ponto por pixel quente, por passagem de satélite."
      />
      <Suspense fallback={<Notice kind="loading" className="mx-auto mt-10 max-w-[88rem]" />}>
        <FocosTool />
      </Suspense>
      <section aria-labelledby="limites" className="mx-auto mt-16 max-w-[88rem] px-4 sm:px-6">
        <h2 id="limites" className="font-serif text-3xl">
          O que um foco não diz
        </h2>
        <ul className="mt-5 grid gap-3 md:grid-cols-3">
          {[
            ["Não é um incêndio", "Uma queimada pode gerar vários focos, e satélites diferentes podem detectar o mesmo fogo."],
            ["Não é área queimada", "A extensão do que queimou é medida por outros produtos, como o MapBiomas Fogo."],
            ["Não prova causa nem ilegalidade", "Nuvens, horário da passagem e resolução limitam o que o satélite vê. Para emergências, procure a Defesa Civil (199) ou os Bombeiros (193)."],
          ].map(([t, d]) => (
            <li key={t} className="panel p-5">
              <p className="font-serif text-xl">{t}</p>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{d}</p>
            </li>
          ))}
        </ul>
      </section>
      <Related slugs={["atmosfera", "meu-territorio", "biomas"]} />
    </>
  );
}
