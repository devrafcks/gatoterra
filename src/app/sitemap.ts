import type { MetadataRoute } from "next";
import { BIOMES } from "@/content/biomes";
import { DOMAINS, READY } from "@/content/modules";
import { absoluteUrl, SITE } from "@/lib/site";

export const dynamic = "force-static";

const REVIEWED = new Date(SITE.dataReviewedAt);

export default function sitemap(): MetadataRoute.Sitemap {
  const page = (path: string, priority: number, changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"] = "monthly") => ({
    url: absoluteUrl(path),
    lastModified: REVIEWED,
    changeFrequency,
    priority,
  });
  return [
    page("/", 1, "daily"),
    ...DOMAINS.map((d) => page(`/${d.slug}/`, 0.7)),
    ...READY.map((m) => page(m.href, m.domain === "monitor" ? 0.9 : 0.8, m.domain === "monitor" ? "daily" : "monthly")),
    ...BIOMES.map((b) => page(`/territorios/biomas/${b.slug}/`, 0.7)),
    page("/sobre/", 0.4, "yearly"),
    page("/privacidade/", 0.2, "yearly"),
  ];
}
