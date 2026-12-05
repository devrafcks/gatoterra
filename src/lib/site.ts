export const SITE = {
  name: "Gatoterra",
  wordmark: "gatoterra.",
  url: "https://gatoterra.vercel.app",
  title: "Gatoterra — A Terra tem memória",
  description:
    "Observatório ambiental independente: focos de calor, perda de vegetação, fogo, biomas e o seu município contados com dados abertos do INPE, MapBiomas e IBGE. Gratuito e sem cadastro.",
  signature: "A Terra tem memória.",
  tagline: "O que existia. O que permanece. O que ainda podemos preservar.",
  locale: "pt_BR",
  repo: "https://github.com/devrafcks/gatoterra",
  author: "devrafcks",
  lab: { name: "Gatolab", url: "https://gatlas-explorer.vercel.app/gatolab/" },
  /** Version of the editorial data set (facts, pairs, biomes). Bump with each review. */
  dataVersion: "2026.12",
  dataReviewedAt: "2026-12-05",
} as const;

export function absoluteUrl(path = "/") {
  return `${SITE.url}${path.startsWith("/") ? path : `/${path}`}`;
}

/**
 * Open Graph and Twitter blocks for a page. Next replaces (does not merge)
 * nested metadata objects, so every page passes its own complete set.
 */
export function socialMeta({ title, description, path, image = "/og/default.png" }: { title: string; description: string; path: string; image?: string }) {
  const images = [{ url: image, width: 1200, height: 630, alt: title }];
  return {
    openGraph: { type: "website" as const, locale: SITE.locale, siteName: SITE.name, url: path, title, description, images },
    twitter: { card: "summary_large_image" as const, title, description, images: [image] },
  };
}
