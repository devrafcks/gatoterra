import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { PageIntro } from "@/components/layout/page-intro";
import { BrazilMap } from "@/components/terra/brazil-map";
import { Related } from "@/components/terra/related";
import { SourceLine } from "@/components/terra/source-line";
import { BiomeCard } from "@/components/terra/biome-card";
import { BIOME_AREA_SOURCE, BIOMES, BRAZIL_BIOME_AREA_KM2 } from "@/content/biomes";
import { fmt } from "@/lib/format";
import { socialMeta } from "@/lib/site";

const TITLE = "Biomas do Brasil: Amazônia, Cerrado, Caatinga, Mata Atlântica, Pantanal e Pampa";
const DESC = "Os seis biomas brasileiros com área oficial do IBGE, cobertura nativa, desmatamento e fogo recentes do MapBiomas, e os focos de calor dos últimos dias.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  alternates: { canonical: "/territorios/biomas/" },
  ...socialMeta({ title: TITLE, description: DESC, path: "/territorios/biomas/", image: "/og/biomas.png" }),
};

export default function Page() {
  const sorted = [...BIOMES].sort((a, b) => b.areaKm2 - a.areaKm2);
  return (
    <>
      <PageIntro
        crumbs={[
          { href: "/territorios/", label: "Territórios" },
          { href: "/territorios/biomas/", label: "Biomas do Brasil" },
        ]}
        eyebrow="Territórios · Experiência 09"
        title="Os seis mundos do Brasil"
        lead="Cada bioma tem seu clima, sua relação com o fogo e sua história de ocupação. Comparar números entre eles exige cuidado: tamanhos e ecologias são muito diferentes."
      />
      <section aria-label="Mapa e proporções" className="mx-auto mt-12 grid max-w-[88rem] gap-10 px-4 sm:px-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-center">
        <BrazilMap showBiomes biomeTints={Object.fromEntries(BIOMES.map((b) => [b.slug, b.tint]))} title="Mapa dos seis biomas do Brasil, limites simplificados" />
        <div>
          <p className="meta text-muted-foreground">Proporção do território brasileiro</p>
          <div className="mt-4 flex h-5 overflow-hidden rounded-full" aria-hidden>
            {sorted.map((b) => (
              <span key={b.slug} style={{ width: `${(b.areaKm2 / BRAZIL_BIOME_AREA_KM2) * 100}%`, background: b.tint }} />
            ))}
          </div>
          <ol className="mt-6 grid gap-0 divide-y divide-border border-y border-border">
            {sorted.map((b) => (
              <li key={b.slug}>
                <Link href={`/territorios/biomas/${b.slug}/`} className="group grid grid-cols-[1rem_1fr_auto_auto] items-center gap-4 py-4">
                  <span className="size-3.5 rounded-sm" style={{ background: b.tint }} aria-hidden />
                  <span>
                    <span className="font-serif text-2xl">{b.name}</span>
                    <span className="block text-sm text-muted-foreground italic">{b.epithet}</span>
                  </span>
                  <span className="text-right tabular">
                    <span className="font-mono text-sm">{fmt((b.areaKm2 / BRAZIL_BIOME_AREA_KM2) * 100)}%</span>
                    <span className="meta block text-muted-foreground">{fmt(b.areaKm2)} km²</span>
                  </span>
                  <ArrowRight className="size-4 text-folha transition-transform group-hover:translate-x-1" aria-hidden />
                </Link>
              </li>
            ))}
          </ol>
          <SourceLine className="mt-4" sourceId={BIOME_AREA_SOURCE.sourceId} url={BIOME_AREA_SOURCE.url} extra="limites de 2025 · mapa com limites de 2019, simplificado" />
        </div>
      </section>
      <ul className="mx-auto mt-16 grid max-w-[88rem] gap-4 px-4 sm:grid-cols-2 sm:px-6 lg:grid-cols-3">
        {BIOMES.map((b) => (
          <li key={b.slug}>
            <BiomeCard b={b} />
          </li>
        ))}
      </ul>
      <Related slugs={["meu-territorio", "focos", "especies"]} />
    </>
  );
}
