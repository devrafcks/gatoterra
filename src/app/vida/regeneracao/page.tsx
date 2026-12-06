import { Suspense } from "react";
import type { Metadata } from "next";
import { PageIntro } from "@/components/layout/page-intro";
import { Notice } from "@/components/terra/notice";
import { Related } from "@/components/terra/related";
import { RegeneracaoTool } from "@/features/regeneracao/tool";
import { socialMeta } from "@/lib/site";

const TITLE = "A Natureza Resiste: o verde de um lugar, ano a ano desde 2000";
const DESC = "O índice de vegetação NDVI do satélite MODIS em qualquer município, de 2000 até hoje, sempre na mesma estação. Vegetação que volta, sem confundir com restauração completa.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  alternates: { canonical: "/vida/regeneracao/" },
  ...socialMeta({ title: TITLE, description: DESC, path: "/vida/regeneracao/" }),
};

export default function Page() {
  return (
    <>
      <PageIntro
        crumbs={[
          { href: "/vida/", label: "Vida" },
          { href: "/vida/regeneracao/", label: "A Natureza Resiste" },
        ]}
        eyebrow="Vida · Experiência 02"
        title="A Natureza Resiste"
        lead="Onde o fogo passou e onde o pasto foi abandonado, o verde pode voltar. Veja o que o satélite MODIS enxerga num lugar, todo fim de julho, desde 2000."
      />
      <Suspense fallback={<Notice kind="loading" className="mx-auto mt-10 max-w-[88rem]" />}>
        <RegeneracaoTool />
      </Suspense>
      <Related slugs={["fragmentacao", "antes-e-depois", "especies"]} />
    </>
  );
}
