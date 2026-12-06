import type { Metadata } from "next";
import { PageIntro } from "@/components/layout/page-intro";
import { Related } from "@/components/terra/related";
import { AlertasTool } from "@/features/alertas/tool";
import { socialMeta } from "@/lib/site";

const TITLE = "Alertas de desmatamento: DETER na Amazônia e no Cerrado";
const DESC = "Os alertas DETER do INPE dos últimos 30 ou 90 dias, em mapa e por classe, estado, município e semana, consultados direto do TerraBrasilis.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  alternates: { canonical: "/monitor/alertas/" },
  ...socialMeta({ title: TITLE, description: DESC, path: "/monitor/alertas/" }),
};

export default function Page() {
  return (
    <>
      <PageIntro
        crumbs={[
          { href: "/monitor/", label: "Monitor" },
          { href: "/monitor/alertas/", label: "Alertas de desmatamento" },
        ]}
        eyebrow="Monitor · Experiência 05"
        title="Alertas de desmatamento"
        lead="Evidências para investigar, não veredictos. O DETER aponta onde a cobertura mudou nas últimas semanas, para que a fiscalização chegue antes."
      />
      <AlertasTool />
      <Related slugs={["cobertura", "arquivo", "panorama"]} />
    </>
  );
}
