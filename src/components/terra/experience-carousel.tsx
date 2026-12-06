import { SqueezeCarousel, type SqueezeSlide } from "@/components/ui/carousel-squeeze";
import { DOMAINS, READY } from "@/content/modules";

/** One forest photo per experience (public/media/floresta, Unsplash). */
const PHOTO: Record<string, [string, string]> = {
  focos: ["raios.jpg", "Sol atravessando a copa de uma floresta"],
  atmosfera: ["vale-nevoa.jpg", "Vale de floresta coberto de névoa"],
  "antes-e-depois": ["colinas.jpg", "Colinas verdes vistas de longe"],
  relogio: ["arvore.jpg", "Uma árvore grande e antiga"],
  biomas: ["dossel.jpg", "Dossel da floresta visto de baixo"],
  "meu-territorio": ["trilha.jpg", "Trilha entrando na mata"],
  dimensao: ["mata-escura.jpg", "Interior escuro de uma mata fechada"],
  especies: ["sub-bosque.jpg", "Sub-bosque com folhas e samambaias"],
};

const domainName = (slug: string) => DOMAINS.find((d) => d.slug === slug)?.name ?? "";

/** The live experiences as a squeeze carousel: one open, the rest as slats. */
export function ExperienceCarousel() {
  const slides: SqueezeSlide[] = READY.filter((m) => PHOTO[m.slug]).map((m) => ({
    id: m.slug,
    title: /[.?!]$/.test(m.title) ? m.title : `${m.title}.`,
    description: m.tagline,
    image: `/media/floresta/${PHOTO[m.slug][0]}`,
    imageAlt: PHOTO[m.slug][1],
    overlay: (
      <span className="text-papel">
        <span className="meta block text-broto">{domainName(m.domain)}</span>
        <span className="mt-1 block text-xl leading-tight sm:text-2xl">{m.line}</span>
      </span>
    ),
    action: "Abrir",
    href: m.href,
  }));
  return (
    <SqueezeCarousel
      slides={slides}
      label="Experiências do observatório"
      accent="var(--floresta-2)"
      accentForeground="var(--papel)"
      autoplay
      interval={7000}
    />
  );
}
