import { Suspense } from "react";
import type { Metadata } from "next";
import { PageIntro } from "@/components/layout/page-intro";
import { Notice } from "@/components/terra/notice";
import { Related } from "@/components/terra/related";
import { SpeciesTool } from "@/features/especies/tool";
import { socialMeta } from "@/lib/site";

const TITLE = "Habitantes Esquecidos: as espécies registradas perto do seu município";
const DESC = "As espécies com mais registros ao redor de qualquer município brasileiro no GBIF, com nome popular, foto de licença aberta e crédito, sem revelar onde foram vistas.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  alternates: { canonical: "/vida/especies/" },
  ...socialMeta({ title: TITLE, description: DESC, path: "/vida/especies/", image: "/og/especies.png" }),
};

export default function Page() {
  return (
    <>
      <PageIntro
        crumbs={[
          { href: "/vida/", label: "Vida" },
          { href: "/vida/especies/", label: "Habitantes Esquecidos" },
        ]}
        eyebrow="Vida · Experiência 13"
        title="Habitantes Esquecidos"
        lead="Quem vive nessas paisagens? Os registros abertos de biodiversidade mostram parte da resposta, e também onde ainda falta olhar."
      />
      <Suspense fallback={<Notice kind="loading" className="mx-auto mt-10 max-w-[88rem]" />}>
        <SpeciesTool />
      </Suspense>
      <Related slugs={["meu-territorio", "biomas", "glossario"]} />
    </>
  );
}
