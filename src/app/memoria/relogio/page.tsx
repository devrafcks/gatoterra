import type { Metadata } from "next";
import { PageIntro } from "@/components/layout/page-intro";
import { Related } from "@/components/terra/related";
import { ClockTool } from "@/features/relogio/tool";
import { socialMeta } from "@/lib/site";

const TITLE = "Relógio da Floresta: a escala do desmatamento em segundos";
const DESC = "O total anual de desmatamento do MapBiomas e do INPE dividido pelos segundos do ano: quanto, na média, desaparece enquanto você lê. A conta aparece antes da animação.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  alternates: { canonical: "/memoria/relogio/" },
  ...socialMeta({ title: TITLE, description: DESC, path: "/memoria/relogio/", image: "/og/relogio.png" }),
};

export default function Page() {
  return (
    <>
      <PageIntro
        crumbs={[
          { href: "/memoria/", label: "Memória" },
          { href: "/memoria/relogio/", label: "Relógio da Floresta" },
        ]}
        eyebrow="Memória · Experiência 05"
        title="Relógio da Floresta"
        lead="Números anuais são grandes demais para sentir. Aqui, o total de um ano vira o ritmo de cada segundo, com a conta à vista e a média histórica declarada."
      />
      <ClockTool />
      <Related slugs={["dimensao", "antes-e-depois", "metodologia"]} />
    </>
  );
}
