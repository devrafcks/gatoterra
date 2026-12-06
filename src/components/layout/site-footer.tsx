import RidgelineDitherFooter from "@/components/ui/ridgeline-dither-footer";
import { Guardian, TerraMark } from "@/components/mascot/guardian";
import { DOMAINS } from "@/content/modules";
import { SITE } from "@/lib/site";

/** The Gatolab triad: three independent products, linked, never sharing a session. */
const TRIAD = [
  { name: "Gatélite", verb: "Observar", url: "https://gatelite.vercel.app", mark: "/brand/gatolab/gatelite.svg" },
  { name: "Gatlas", verb: "Descobrir", url: "https://gatlas-explorer.vercel.app", mark: "/brand/gatolab/gatlas.svg" },
  { name: "Gatoterra", verb: "Preservar", url: "/", mark: "/brand/gatoterra-mark.svg" },
] as const;

function Triad() {
  return (
    <section aria-labelledby="rodape-gatolab" className="flex flex-col gap-4 border-y border-[#d5d9c6] py-5 lg:flex-row lg:items-center lg:justify-between">
      <h2 id="rodape-gatolab" className="text-sm text-[#596a54]">
        Parte do{" "}
        <a href={SITE.lab.url} target="_blank" rel="noopener noreferrer" className="link font-bold text-floresta">
          Gatolab
        </a>
        , um universo de ciência aberta.
      </h2>
      <ul className="flex flex-wrap gap-x-7 gap-y-3">
        {TRIAD.map((p) => (
          <li key={p.name}>
            <a
              href={p.url}
              {...(p.url.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : { "aria-current": "page" as const })}
              className="group flex items-center gap-2.5"
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- static SVG marks */}
              <img src={p.mark} alt="" width={32} height={32} className="size-8 shrink-0 rounded-[9px] transition-transform duration-300 group-hover:-rotate-6" />
              <span className="leading-tight">
                <span className="block font-serif text-lg text-floresta group-hover:underline">{p.name}</span>
                <span className="meta block text-[0.62rem] text-[#596a54]">{p.verb}</span>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

/**
 * The footer: a dithered range of green ridges under drifting mist, with the
 * guardian standing on the nearest crest. Links are plain anchors so the
 * static export needs nothing at runtime.
 */
export function SiteFooter() {
  return (
    <div className="mx-2 mt-3 mb-2 overflow-hidden rounded-[1.75rem] sm:mx-3.5 sm:mb-3.5 sm:rounded-[2.25rem]">
      <RidgelineDitherFooter
        name="gatoterra"
        nameNode={<>gato<span className="accent" style={{ color: "var(--color-folha)" }}>terra</span></>}
        logo={<TerraMark className="size-9" />}
        tagline="A Terra tem memória. Fogo, florestas, ar e vida no Brasil, com a fonte de cada número à vista."
        columns={[
          { title: "Observatório", links: DOMAINS.map((d) => ({ label: d.name, href: `/${d.slug}/` })) },
          {
            title: "Comece por",
            links: [
              { label: "Meu Território", href: "/territorios/meu-territorio/" },
              { label: "Terra em Chamas", href: "/monitor/focos/", badge: "Ao vivo" },
              { label: "Relógio da Floresta", href: "/memoria/relogio/" },
              { label: "Os seis biomas", href: "/territorios/biomas/" },
            ],
          },
          {
            title: "Projeto",
            links: [
              { label: "Sobre", href: "/sobre/" },
              { label: "Acessibilidade", href: "/sobre/#acessibilidade" },
              { label: "Fontes e licenças", href: "/ciencia/fontes/" },
              { label: "Privacidade", href: "/privacidade/" },
            ],
          },
        ]}
        socials={[{ icon: "github", href: SITE.repo, label: "Código no GitHub" }]}
        extra={<Triad />}
        copyright="Código MIT. Os dados pertencem às fontes citadas em cada página."
        credit={null}
        sceneSlot={<Guardian mood="idle" label="O gato guardião do Gatoterra, de pé sobre a serra" className="size-28 sm:size-36" />}
        palette={{
          paper: "#f2f3e9",
          ink: "#263e2b",
          muted: "#596a54",
          line: "#d5d9c6",
          tones: ["#f2f3e9", "#dfe7cf", "#bcd49f", "#8fbf6a", "#5f8a58", "#365b3e", "#1a2c1e"],
        }}
        seed={19}
        ridges={6}
        maxWidth="88rem"
        height="720px"
        fontFamily="var(--font-arimo), Helvetica, Arial, sans-serif"
        monoFamily="var(--font-arimo), Helvetica, Arial, sans-serif"
      />
    </div>
  );
}
