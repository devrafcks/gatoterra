import { Suspense } from "react";
import type { Metadata } from "next";
import { PageIntro } from "@/components/layout/page-intro";
import { Notice } from "@/components/terra/notice";
import { Related } from "@/components/terra/related";
import { TerritoryTool } from "@/features/territorio/tool";
import { socialMeta } from "@/lib/site";

const TITLE = "Meu Território: o perfil ambiental do seu município";
const DESC = "Limite oficial, bioma, focos de calor dos últimos 7 dias e o ar de agora para qualquer um dos 5.571 municípios do IBGE, com as fontes à vista.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  alternates: { canonical: "/territorios/meu-territorio/" },
  ...socialMeta({ title: TITLE, description: DESC, path: "/territorios/meu-territorio/", image: "/og/meu-territorio.png" }),
};

export default function Page() {
  return (
    <>
      <PageIntro
        crumbs={[
          { href: "/territorios/", label: "Territórios" },
          { href: "/territorios/meu-territorio/", label: "Meu Território" },
        ]}
        eyebrow="Territórios · Experiência 11"
        title="Meu Território"
        lead="Um perfil ambiental compartilhável para qualquer município. O link leva o código IBGE, nunca a sua localização."
      />
      <Suspense fallback={<Notice kind="loading" className="mx-auto mt-10 max-w-[88rem]" />}>
        <TerritoryTool />
      </Suspense>
      <Related slugs={["focos", "especies", "dimensao"]} />
    </>
  );
}
