import { Suspense } from "react";
import type { Metadata } from "next";
import { PageIntro } from "@/components/layout/page-intro";
import { Notice } from "@/components/terra/notice";
import { Related } from "@/components/terra/related";
import { AtmosphereTool } from "@/features/atmosfera/tool";
import { socialMeta } from "@/lib/site";

const TITLE = "Para Onde Vai a Fumaça? Partículas no ar e vento por município";
const DESC = "PM2,5, PM10 e vento nas últimas 24 horas e nas próximas 24, para qualquer município, com a diretriz da OMS como referência. Valores do modelo CAMS via Open-Meteo.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  alternates: { canonical: "/monitor/atmosfera/" },
  ...socialMeta({ title: TITLE, description: DESC, path: "/monitor/atmosfera/" }),
};

export default function Page() {
  return (
    <>
      <PageIntro
        crumbs={[
          { href: "/monitor/", label: "Monitor" },
          { href: "/monitor/atmosfera/", label: "Para Onde Vai a Fumaça?" },
        ]}
        eyebrow="Monitor · Experiência 02"
        title="Para Onde Vai a Fumaça?"
        lead="A atmosfera conecta lugares. Veja as partículas finas no ar de um município e de onde sopra o vento, hora a hora."
      />
      <Suspense fallback={<Notice kind="loading" className="mx-auto mt-10 max-w-[88rem]" />}>
        <AtmosphereTool />
      </Suspense>
      <Related slugs={["focos", "meu-territorio", "glossario"]} />
    </>
  );
}
