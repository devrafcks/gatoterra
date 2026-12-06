import type { Metadata } from "next";
import { PageIntro } from "@/components/layout/page-intro";
import { Related } from "@/components/terra/related";
import { PanoramaTool } from "@/features/panorama/tool";
import { socialMeta } from "@/lib/site";

const TITLE = "Panorama do Fogo: duas semanas de focos de calor em um painel";
const DESC = "Focos de calor do INPE nos últimos 14 dias: comparação com o período anterior, estados dia a dia, biomas e a hora das detecções. Dias sem arquivo aparecem como lacuna.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  alternates: { canonical: "/monitor/panorama/" },
  ...socialMeta({ title: TITLE, description: DESC, path: "/monitor/panorama/", image: "/og/focos.png" }),
};

export default function Page() {
  return (
    <>
      <PageIntro
        crumbs={[
          { href: "/monitor/", label: "Monitor" },
          { href: "/monitor/panorama/", label: "Panorama do Fogo" },
        ]}
        eyebrow="Monitor · Experiência 03"
        title="Panorama do Fogo"
        lead="Duas semanas de focos de calor em um só painel. Compare com o período anterior, veja os estados dia a dia e descubra a que horas os satélites enxergam o fogo."
      />
      <PanoramaTool />
      <Related slugs={["focos", "historico-fogo", "atmosfera"]} />
    </>
  );
}
