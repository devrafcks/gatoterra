import { Suspense } from "react";
import type { Metadata } from "next";
import { PageIntro } from "@/components/layout/page-intro";
import { Notice } from "@/components/terra/notice";
import { Related } from "@/components/terra/related";
import { FragmentacaoTool } from "@/features/fragmentacao/tool";
import { socialMeta } from "@/lib/site";

const TITLE = "Florestas fragmentadas: quanto resta e em quantos pedaços";
const DESC = "O mapa do PRODES de qualquer município, lido pixel a pixel: vegetação nativa que resta, número de fragmentos, o maior bloco contínuo e a vegetação de borda.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  alternates: { canonical: "/vida/fragmentacao/" },
  ...socialMeta({ title: TITLE, description: DESC, path: "/vida/fragmentacao/" }),
};

export default function Page() {
  return (
    <>
      <PageIntro
        crumbs={[
          { href: "/vida/", label: "Vida" },
          { href: "/vida/fragmentacao/", label: "Florestas fragmentadas" },
        ]}
        eyebrow="Vida · Experiência 03"
        title="Florestas fragmentadas"
        lead="Uma onça precisa de floresta contínua; um macaco não atravessa pasto. O mapa do PRODES, lido pixel a pixel, mostra quanto resta e em quantos pedaços."
      />
      <Suspense fallback={<Notice kind="loading" className="mx-auto mt-10 max-w-[88rem]" />}>
        <FragmentacaoTool />
      </Suspense>
      <Related slugs={["regeneracao", "cobertura", "especies"]} />
    </>
  );
}
