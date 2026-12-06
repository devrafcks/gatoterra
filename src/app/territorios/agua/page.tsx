import { Suspense } from "react";
import type { Metadata } from "next";
import { PageIntro } from "@/components/layout/page-intro";
import { Notice } from "@/components/terra/notice";
import { Related } from "@/components/terra/related";
import { AguaTool } from "@/features/agua/tool";
import { socialMeta } from "@/lib/site";

const TITLE = "Água que permanece: a vazão dos rios de cada município";
const DESC = "A vazão diária do rio principal de qualquer município, desde 1997, comparada com a faixa normal para a data. Modelo GloFAS do Copernicus, via Open-Meteo.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  alternates: { canonical: "/territorios/agua/" },
  ...socialMeta({ title: TITLE, description: DESC, path: "/territorios/agua/" }),
};

export default function Page() {
  return (
    <>
      <PageIntro
        crumbs={[
          { href: "/territorios/", label: "Territórios" },
          { href: "/territorios/agua/", label: "Água que permanece" },
        ]}
        eyebrow="Territórios · Experiência 04"
        title="Água que permanece"
        lead="A floresta faz chover, e a chuva vira rio. Veja quanta água passa hoje no rio principal de um município, comparada com quase trinta anos de registros do modelo."
      />
      <Suspense fallback={<Notice kind="loading" className="mx-auto mt-10 max-w-[88rem]" />}>
        <AguaTool />
      </Suspense>
      <Related slugs={["atmosfera", "meu-territorio", "biomas"]} />
    </>
  );
}
