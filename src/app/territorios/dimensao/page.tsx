import { Suspense } from "react";
import type { Metadata } from "next";
import { PageIntro } from "@/components/layout/page-intro";
import { Notice } from "@/components/terra/notice";
import { Related } from "@/components/terra/related";
import { DimensionTool } from "@/features/dimensao/tool";
import { socialMeta } from "@/lib/site";

const TITLE = "A Dimensão da Perda: quanto é um milhão de hectares";
const DESC = "Transforme áreas de desmatamento e fogo em campos de futebol, quadrados e círculos, e compare com o tamanho do seu município. As contas ficam à vista.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  alternates: { canonical: "/territorios/dimensao/" },
  ...socialMeta({ title: TITLE, description: DESC, path: "/territorios/dimensao/", image: "/og/dimensao.png" }),
};

export default function Page() {
  return (
    <>
      <PageIntro
        crumbs={[
          { href: "/territorios/", label: "Territórios" },
          { href: "/territorios/dimensao/", label: "A Dimensão da Perda" },
        ]}
        eyebrow="Territórios · Experiência 10"
        title="A Dimensão da Perda"
        lead="Quanto é um milhão de hectares? Coloque a área ao lado de um lugar que você conhece."
      />
      <Suspense fallback={<Notice kind="loading" className="mx-auto mt-10 max-w-[88rem]" />}>
        <DimensionTool />
      </Suspense>
      <Related slugs={["relogio", "meu-territorio", "metodologia"]} />
    </>
  );
}
