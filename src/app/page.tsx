import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Guardian } from "@/components/mascot/guardian";
import { HeroSearch } from "@/components/home/hero-search";
import { LiveFocos } from "@/components/home/live-focos";
import { BeforeAfter } from "@/components/terra/before-after";
import { BrazilMap } from "@/components/terra/brazil-map";
import { DomainCard } from "@/components/terra/domain-card";
import { ExperienceCarousel } from "@/components/terra/experience-carousel";
import { NightCall } from "@/components/terra/night-call";
import { BiomeCard } from "@/components/terra/biome-card";
import { IndicatorCard } from "@/components/terra/indicator-card";
import { PixelLeaf } from "@/components/terra/pixel-leaf";
import ScrollExpandMedia from "@/components/ui/scroll-expansion-hero";
import { SourceLine } from "@/components/terra/source-line";
import { BIOMES } from "@/content/biomes";
import { INDICATORS } from "@/content/indicators";
import { DOMAINS } from "@/content/modules";
import { PAIRS } from "@/content/pairs";
import { fmtDate } from "@/lib/format";

const featured = PAIRS[0];

export default function Home() {
  return (
    <>
      {/* Opening: a still forest; scrolling opens a window of living jungle until it fills the screen. */}
      <ScrollExpandMedia
        mediaSrc="/media/video/floresta.mp4"
        posterSrc="/media/floresta/dossel.jpg"
        bgImageSrc="/media/floresta/vale-nevoa.jpg"
        titleStart="A Terra tem"
        titleEnd="memória."
        scrollHint="Role para abrir a floresta"
      />

      {/* A paper panel rises over the forest: the search and the measured numbers. */}
      <section aria-labelledby="indicadores" className="relative z-20 mx-2 -mt-16 rounded-[1.75rem] bg-papel px-4 pt-10 shadow-[0_-24px_60px_-30px_rgb(10_22_14/0.5)] sm:mx-6 sm:-mt-24 sm:rounded-[2.25rem] sm:px-8 sm:pt-14">
        <div className="mx-auto grid max-w-[84rem] gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:items-end">
          <div>
            <p className="meta text-folha">Comece pelo seu lugar</p>
            <h2 className="display mt-3 text-[clamp(2.4rem,5vw,4.2rem)]">Qual é a história do <span className="accent">chão</span> que você pisa?</h2>
          </div>
          <div>
            <HeroSearch />
            <p className="meta mt-3 text-muted-foreground">5.571 municípios do IBGE · sem cadastro · sem pedir sua localização</p>
          </div>
        </div>
        <div className="mx-auto mt-16 max-w-[84rem]">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 id="indicadores" className="display text-[clamp(2rem,4.4vw,3.4rem)]">
              O que já foi <span className="accent">medido</span>.
            </h2>
            <p className="max-w-md text-muted-foreground">Cada sistema mede de um jeito. Por isso os números abaixo não se somam nem se comparam entre si.</p>
          </div>
          <div className="mt-8 grid gap-3 md:grid-cols-3">
            <IndicatorCard ind={INDICATORS.radBrasil2025} />
            <IndicatorCard ind={INDICATORS.fogoBrasil2025} tone="fire" />
            <IndicatorCard ind={INDICATORS.prodes2026} />
          </div>
        </div>
      </section>

      {/* One landscape, two dates. */}
      <section aria-labelledby="memoria" className="mx-auto mt-24 grid max-w-[88rem] gap-10 px-4 sm:mt-32 sm:px-6 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:items-center">
        <div>
          <p className="meta text-folha">Memória · O Que Já Foi Verde</p>
          <h2 id="memoria" className="display mt-3 text-[clamp(2.2rem,4.6vw,3.8rem)]">
            {featured.title}, em {featured.before.slice(0, 4)} e {featured.after.slice(0, 4)}.
          </h2>
          <p className="mt-5 max-w-md text-lg leading-relaxed text-muted-foreground">{featured.summary}</p>
          <Link href="/memoria/antes-e-depois/" className="btn-pill mt-8">
            Ver as cinco paisagens <ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>
        <div className="relative">
          <Guardian mood="looking" label="O gato guardião observando a paisagem" className="absolute -top-20 right-6 z-10 size-24 sm:size-28" />
          <BeforeAfter pair={featured} />
          <SourceLine className="mt-3" sourceId="nasa-gibs" extra={`MODIS Terra, 250 m · ${featured.place} · ${fmtDate(featured.before)} → ${fmtDate(featured.after)}`} />
        </div>
      </section>

      {/* Live: the last 24 hours of heat detections. */}
      <section aria-labelledby="agora" className="mx-auto mt-24 max-w-[88rem] px-4 sm:mt-32 sm:px-6">
        <p className="meta text-brasa">Ao vivo · INPE</p>
        <h2 id="agora" className="display mt-2 max-w-3xl text-[clamp(2rem,4.4vw,3.4rem)]">
          O fogo deixa sinais que podem ser observados <span className="accent">do espaço</span>.
        </h2>
        <div className="mt-10">
          <LiveFocos />
        </div>
        <ul className="mt-10 grid gap-3 md:grid-cols-3">
          {[
            { href: "/monitor/panorama/", k: "Painel · 14 dias", t: "Panorama do Fogo", d: "Dias, estados, biomas e a hora em que os satélites enxergam o fogo.", tone: "bg-brasa-soft" },
            { href: "/monitor/alertas/", k: "DETER · ao vivo", t: "Alertas de desmatamento", d: "Onde a cobertura mudou nas últimas semanas, na Amazônia e no Cerrado.", tone: "bg-floresta-2 text-papel" },
            { href: "/monitor/historico-fogo/", k: "INPE · desde 2003", t: "Histórico do fogo", d: "Mais de vinte anos de focos, por bioma, por estado e mês a mês.", tone: "bg-[#e3eccf]" },
          ].map((c) => (
            <li key={c.href}>
              <Link href={c.href} className={`group flex h-full flex-col rounded-[1.4rem] p-6 transition-transform hover:-translate-y-0.5 ${c.tone}`}>
                <span className="meta text-[0.66rem] opacity-75">{c.k}</span>
                <span className="mt-3 text-[1.7rem] leading-tight">{c.t}</span>
                <span className="mt-2 text-sm leading-relaxed opacity-80">{c.d}</span>
                <span className="mt-auto flex items-center gap-1 pt-6 text-sm font-medium">
                  Abrir <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* Six biomes. */}
      <section aria-labelledby="biomas" className="mx-auto mt-24 max-w-[88rem] px-4 sm:mt-32 sm:px-6">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,0.7fr)_minmax(0,2fr)]">
          <div>
            <p className="meta text-folha">Territórios</p>
            <h2 id="biomas" className="display mt-2 text-[clamp(2rem,4.4vw,3.4rem)]">
              Seis biomas. Muitas formas <span className="accent">de vida</span>.
            </h2>
            <p className="mt-4 max-w-md leading-relaxed text-muted-foreground">
              Cada território tem uma memória própria. Nem todo bioma é floresta: campos, savanas e áreas úmidas também são vegetação nativa.
            </p>
            <BrazilMap
              showBiomes
              biomeTints={Object.fromEntries(BIOMES.map((b) => [b.slug, b.tint]))}
              title="Mapa dos seis biomas brasileiros"
              className="mt-8 max-w-sm"
            />
          </div>
          <ul className="grid content-start gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {BIOMES.map((b) => (
              <li key={b.slug}>
                <BiomeCard b={b} />
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Forest band: the clock and the scale of loss. */}
      <section aria-labelledby="tempo" className="mx-auto mt-24 max-w-[88rem] px-4 sm:mt-32 sm:px-6">
        <div className="photo-band rounded-[1.6rem] px-6 py-16 sm:rounded-[2rem] sm:px-12 sm:py-28">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/media/floresta/raios.jpg" alt="" loading="lazy" className="photo-band-img" />
          <PixelLeaf tone="broto" className="pointer-events-none absolute -right-6 -bottom-4 h-56 w-72 opacity-25" />
          <p className="meta text-broto">Memória</p>
          <h2 id="tempo" className="display mt-3 max-w-3xl text-[clamp(2.2rem,5vw,4rem)]">
            Uma média histórica, não um acontecimento <span className="accent">neste segundo</span>.
          </h2>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-papel/85">
            Em 2025, o Brasil perdeu em média 2.698 hectares de vegetação nativa por dia, segundo o MapBiomas. O Relógio da Floresta transforma essa média em tempo que passa, com a fórmula à vista.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Link href="/memoria/relogio/" className="btn-sun">
              Ver o Relógio da Floresta
              <span className="btn-sun-dot">
                <ArrowRight className="size-4" aria-hidden />
              </span>
            </Link>
            <Link href="/territorios/dimensao/" className="btn btn-on-dark h-13">
              A dimensão da perda
            </Link>
          </div>
        </div>
      </section>

      {/* Every live experience, one open at a time. */}
      <section aria-labelledby="experiencias" className="mx-auto mt-24 max-w-[88rem] px-4 sm:mt-32 sm:px-6">
        <p className="meta text-folha">Por onde começar</p>
        <h2 id="experiencias" className="display mt-2 mb-8 max-w-3xl text-[clamp(2rem,4.4vw,3.4rem)]">
          Comece por uma <span className="accent">pergunta</span>.
        </h2>
        <ExperienceCarousel />
      </section>

      {/* The five domains. */}
      <section aria-labelledby="dominios" className="mx-auto mt-24 max-w-[88rem] px-4 sm:mt-32 sm:px-6">
        <p className="meta text-folha">O observatório</p>
        <h2 id="dominios" className="display mt-2 text-[clamp(2rem,4.4vw,3.4rem)]">
          Cinco jeitos de ler <span className="accent">a paisagem</span>.
        </h2>
        <div className="mt-10 grid gap-5 lg:grid-cols-6">
          {DOMAINS.map((d, i) => (
            <DomainCard key={d.slug} d={d} className={i < 2 ? "lg:col-span-3" : "lg:col-span-2"} />
          ))}
        </div>
      </section>

      {/* Connection to the rest of the Gatolab. */}
      <section aria-labelledby="conexoes" className="mx-auto mt-24 max-w-[88rem] px-4 sm:mt-32 sm:px-6">
        <h2 id="conexoes" className="sr-only">
          Outros projetos do Gatolab
        </h2>
        <div className="grid gap-3 md:grid-cols-2">
          <a href="https://gatelite.vercel.app" target="_blank" rel="noopener noreferrer" className="panel group flex items-center gap-5 p-6 transition-colors hover:border-musgo">
            <Guardian mood="looking" pixels={false} className="size-16 shrink-0" />
            <span>
              <span className="block font-serif text-2xl leading-tight">Quer observar a Terra do espaço?</span>
              <span className="mt-1 flex items-center gap-1 text-folha">
                Conheça o Gatélite <ArrowUpRight className="size-4" aria-hidden />
              </span>
            </span>
          </a>
          <a href="https://gatlas-explorer.vercel.app" target="_blank" rel="noopener noreferrer" className="panel group flex items-center gap-5 p-6 transition-colors hover:border-musgo">
            <Guardian mood="happy" pixels={false} className="size-16 shrink-0" />
            <span>
              <span className="block font-serif text-2xl leading-tight">Quer descobrir mais sobre o planeta?</span>
              <span className="mt-1 flex items-center gap-1 text-folha">
                Explore o Gatlas <ArrowUpRight className="size-4" aria-hidden />
              </span>
            </span>
          </a>
        </div>
      </section>

      <NightCall />
    </>
  );
}
