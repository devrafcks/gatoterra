import type { Metadata } from "next";
import { PageIntro, Section } from "@/components/layout/page-intro";
import { Related } from "@/components/terra/related";
import { Datasets } from "@/features/laboratorio/datasets";
import { SITE, socialMeta } from "@/lib/site";

const TITLE = "Laboratório de Dados: tabelas reproduzíveis com proveniência";
const DESC = "As tabelas que o Gatoterra gera a partir do INPE, para baixar em CSV ou JSON, com fonte, data e o script que as reproduz. E as consultas ao vivo que o site faz.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  alternates: { canonical: "/ciencia/laboratorio/" },
  ...socialMeta({ title: TITLE, description: DESC, path: "/ciencia/laboratorio/" }),
};

const LIVE: [string, string, string][] = [
  ["Focos de calor do dia", "INPE · CSV diário", "https://dataserver-coids.inpe.br/queimadas/queimadas/focos/csv/diario/Brasil/"],
  ["Alertas DETER", "INPE · TerraBrasilis WFS", "https://terrabrasilis.dpi.inpe.br/geoserver/ows?service=WFS&version=2.0.0&request=GetFeature&typeName=deter-amz:deter_amz&count=10&outputFormat=application/json&propertyName=view_date,classname,areamunkm,municipality,uf"],
  ["Mapa do PRODES", "INPE · TerraBrasilis WMS", "https://terrabrasilis.dpi.inpe.br/geoserver/ows?service=WMS&request=GetCapabilities"],
  ["Vazão dos rios", "Copernicus GloFAS · Open-Meteo", "https://flood-api.open-meteo.com/v1/flood?latitude=-3.07&longitude=-59.67&daily=river_discharge&past_days=7"],
  ["Índice de vegetação", "NASA · ORNL DAAC MODIS", "https://modis.ornl.gov/rst/api/v1/MOD13Q1/subset?latitude=-12.6&longitude=-52.2&band=250m_16_days_NDVI&startDate=A2025209&endDate=A2025224&kmAboveBelow=0&kmLeftRight=0"],
  ["Ar e vento", "Open-Meteo · CAMS", "https://air-quality-api.open-meteo.com/v1/air-quality?latitude=-15.6&longitude=-56.1&hourly=pm2_5,pm10&past_days=1"],
  ["Espécies registradas", "GBIF · Occurrence API", "https://api.gbif.org/v1/occurrence/search?country=BR&limit=5"],
  ["Limites e municípios", "IBGE · Malhas e Localidades", "https://servicodados.ibge.gov.br/api/v3/malhas/municipios/5107065/metadados"],
];

export default function Page() {
  return (
    <>
      <PageIntro
        crumbs={[
          { href: "/ciencia/", label: "Ciência" },
          { href: "/ciencia/laboratorio/", label: "Laboratório de Dados" },
        ]}
        eyebrow="Ciência · Experiência 04"
        title="Laboratório de Dados"
        lead="Tudo o que o site mostra pode ser refeito. Aqui estão as tabelas que o Gatoterra deriva dos arquivos do INPE, com fonte, data e o script que as gera, e as consultas ao vivo que o seu navegador faz."
      />
      <div className="mx-auto mt-10 max-w-[88rem] px-4 sm:px-6">
        <Datasets />
      </div>

      <Section id="reproduzir" kicker="Reprodução" title="Refaça as tabelas na sua máquina">
        <div className="panel overflow-hidden">
          <pre className="overflow-x-auto bg-floresta-2 p-5 text-[0.85rem] leading-relaxed text-papel">
            <code>{`git clone ${SITE.repo}.git
cd gatoterra
npm install
npm run history   # baixa os arquivos do INPE e regenera public/data/`}</code>
          </pre>
          <p className="p-5 text-sm leading-relaxed text-muted-foreground">
            O script lê os focos anuais do satélite de referência (cerca de 230 MB), os incrementos do painel PRODES e os alertas DETER dos municípios dos casos. Nada é estimado ou preenchido: uma lacuna continua lacuna.
          </p>
        </div>
      </Section>

      <Section id="ao-vivo" kicker="Ao vivo" title="As consultas que o site faz">
        <ul className="grid gap-3 md:grid-cols-2">
          {LIVE.map(([t, s, url]) => (
            <li key={t} className="panel p-5">
              <p className="text-xl">{t}</p>
              <p className="meta mt-1 text-muted-foreground">{s}</p>
              <a href={url} target="_blank" rel="noopener noreferrer" className="link mt-3 block truncate font-mono text-[0.78rem] text-folha" title={url}>
                {url}
              </a>
            </li>
          ))}
        </ul>
      </Section>
      <Related slugs={["metodologia", "fontes", "historico-fogo"]} />
    </>
  );
}
