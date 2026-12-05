import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { PageIntro } from "@/components/layout/page-intro";
import { BrazilMap } from "@/components/terra/brazil-map";
import { Related } from "@/components/terra/related";
import { SourceLine } from "@/components/terra/source-line";
import { BIOME_AREA_SOURCE, BIOMES, BRAZIL_BIOME_AREA_KM2, biomeBySlug } from "@/content/biomes";
import { BiomeLiveCount } from "@/features/biomas/live-count";
import { fmt } from "@/lib/format";
import { socialMeta } from "@/lib/site";

export const dynamicParams = false;

export function generateStaticParams() {
  return BIOMES.map((b) => ({ slug: b.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const b = biomeBySlug((await params).slug);
  if (!b) return {};
  const title = `${b.name}: ${b.epithet.toLowerCase()}`;
  const description = `${b.summary} Área oficial, cobertura nativa, desmatamento e fogo com fonte, e os focos de calor dos últimos 7 dias.`;
  const path = `/territorios/biomas/${b.slug}/`;
  return { title, description, alternates: { canonical: path }, ...socialMeta({ title, description, path, image: `/og/bioma-${b.slug}.png` }) };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const b = biomeBySlug((await params).slug);
  if (!b) notFound();
  const i = BIOMES.indexOf(b);
  const prev = BIOMES[(i + BIOMES.length - 1) % BIOMES.length];
  const next = BIOMES[(i + 1) % BIOMES.length];
  const share = (b.areaKm2 / BRAZIL_BIOME_AREA_KM2) * 100;

  return (
    <>
      <PageIntro
        crumbs={[
          { href: "/territorios/", label: "Territórios" },
          { href: "/territorios/biomas/", label: "Biomas" },
          { href: `/territorios/biomas/${b.slug}/`, label: b.name },
        ]}
        eyebrow={`Bioma · ${fmt(share)}% do Brasil`}
        title={b.name}
        lead={b.summary}
        aside={
          <div className="w-full max-w-sm rounded-2xl bg-papel/92 p-4 backdrop-blur lg:w-80">
            <BrazilMap highlightBiome={b.slug} biomeTints={{ [b.slug]: b.tint }} title={`O bioma ${b.name} no mapa do Brasil`} />
          </div>
        }
      >
        <p className="mt-4 font-serif text-2xl text-broto">{b.epithet}</p>
      </PageIntro>

      <section aria-labelledby="numeros" className="mx-auto mt-14 max-w-[88rem] px-4 sm:px-6">
        <h2 id="numeros" className="sr-only">Números do bioma</h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <div className="panel p-5 sm:p-6">
            <p className="meta text-muted-foreground">Área oficial</p>
            <p className="mt-3 font-serif text-[2.6rem] leading-none tabular">{fmt(b.areaKm2)} km²</p>
            <p className="mt-2 text-sm text-muted-foreground">{fmt(share)}% do território brasileiro.</p>
            <SourceLine className="mt-4" sourceId={BIOME_AREA_SOURCE.sourceId} url={BIOME_AREA_SOURCE.url} extra="2025" />
          </div>
          {b.facts.map((f) => (
            <div key={f.label} className="panel p-5 sm:p-6">
              <p className="meta text-muted-foreground">{f.label}</p>
              <p className="mt-3 font-serif text-[2.6rem] leading-none tabular">{f.value}</p>
              <p className="mt-2 text-sm text-muted-foreground">{f.detail}</p>
              <SourceLine className="mt-4" sourceId={f.sourceId} url={f.url} />
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="paisagem" className="mx-auto mt-14 grid max-w-[88rem] gap-4 px-4 sm:px-6 lg:grid-cols-3">
        <div className="panel p-5 sm:p-6">
          <h2 id="paisagem" className="meta text-muted-foreground">Paisagens</h2>
          <ul className="mt-4 grid gap-2">
            {b.landscape.map((l) => (
              <li key={l} className="flex items-center gap-3 font-serif text-xl">
                <span className="size-2 rounded-[2px]" style={{ background: b.tint }} aria-hidden />
                {l}
              </li>
            ))}
          </ul>
        </div>
        <div className="forest rounded-xl p-5 sm:p-6">
          <h2 className="meta text-broto">O fogo neste bioma</h2>
          <p className="mt-4 font-serif text-2xl leading-snug text-papel">{b.fire}</p>
        </div>
        <BiomeLiveCount inpeName={b.inpeName} name={b.name} />
      </section>

      <section aria-labelledby="cuidado" className="mx-auto mt-4 max-w-[88rem] px-4 sm:px-6">
        <div className="panel grid gap-4 p-5 sm:p-6 md:grid-cols-[auto_1fr_auto] md:items-center">
          <h2 id="cuidado" className="meta text-folha">Antes de comparar</h2>
          <p className="leading-relaxed text-muted-foreground">{b.care}</p>
          <a href={b.factsheet} target="_blank" rel="noopener noreferrer" className="btn btn-outline w-fit">
            Ficha do MapBiomas <ArrowUpRight className="size-4" aria-hidden />
          </a>
        </div>
      </section>

      <nav aria-label="Outros biomas" className="mx-auto mt-14 grid max-w-[88rem] grid-cols-2 gap-4 px-4 sm:px-6">
        <Link href={`/territorios/biomas/${prev.slug}/`} className="panel group flex flex-col p-5 hover:border-musgo">
          <span className="meta flex items-center gap-1 text-muted-foreground"><ArrowLeft className="size-3.5" aria-hidden /> Anterior</span>
          <span className="mt-2 font-serif text-2xl">{prev.name}</span>
        </Link>
        <Link href={`/territorios/biomas/${next.slug}/`} className="panel group flex flex-col items-end p-5 text-right hover:border-musgo">
          <span className="meta flex items-center gap-1 text-muted-foreground">Próximo <ArrowRight className="size-3.5" aria-hidden /></span>
          <span className="mt-2 font-serif text-2xl">{next.name}</span>
        </Link>
      </nav>
      <Related slugs={["meu-territorio", "antes-e-depois", "especies"]} />
    </>
  );
}
