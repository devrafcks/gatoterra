import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { PageIntro } from "@/components/layout/page-intro";
import { Guardian } from "@/components/mascot/guardian";
import { DOMAINS, modulesOf, type DomainSlug } from "@/content/modules";
import { socialMeta } from "@/lib/site";
import { DomainGlyph } from "./domain-glyph";
import { PixelLeaf } from "./pixel-leaf";

export function domainMetadata(slug: DomainSlug): Metadata {
  const d = DOMAINS.find((x) => x.slug === slug)!;
  const title = `${d.name}: ${d.question}`;
  return { title, description: d.description, alternates: { canonical: `/${slug}/` }, ...socialMeta({ title, description: d.description, path: `/${slug}/` }) };
}

/** A domain's front page: its question and every experience in it. */
export function DomainPage({ slug }: { slug: DomainSlug }) {
  const d = DOMAINS.find((x) => x.slug === slug)!;
  const mods = modulesOf(slug);
  return (
    <>
      <PageIntro
        crumbs={[{ href: `/${slug}/`, label: d.name }]}
        eyebrow={d.name}
        title={d.question}
        lead={d.description}
        aside={<DomainGlyph domain={slug} className="hidden size-28 text-broto/80 lg:block" />}
      />
      <section aria-label={`Experiências de ${d.name}`} className="mx-auto mt-14 max-w-[88rem] px-4 sm:px-6">
        <ul className="grid gap-3 md:grid-cols-2">
          {mods.map((m, i) =>
            m.status === "pronto" ? (
              <li key={m.slug}>
                <Link href={m.href} className="panel group flex h-full flex-col p-6 transition-colors hover:border-musgo sm:p-8">
                  <span className="meta text-muted-foreground tabular">{String(i + 1).padStart(2, "0")}</span>
                  <span className="mt-6 font-serif text-[clamp(2rem,3.4vw,2.8rem)] leading-none">{m.title}</span>
                  <span className="mt-3 text-lg leading-snug text-muted-foreground">{m.tagline}</span>
                  <span className="mt-6 font-serif text-xl text-folha italic">“{m.line}”</span>
                  <span className="mt-auto flex items-center gap-1.5 pt-8 font-medium text-folha">
                    Abrir <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
                  </span>
                </Link>
              </li>
            ) : (
              <li key={m.slug} className="flex h-full flex-col rounded-[1.1rem] border border-dashed border-input p-6 sm:p-8">
                <span className="flex items-center justify-between">
                  <span className="meta text-muted-foreground tabular">{String(i + 1).padStart(2, "0")}</span>
                  <span className="meta rounded-full border border-border px-2 py-0.5 text-muted-foreground">em preparação</span>
                </span>
                <span className="mt-6 font-serif text-[clamp(2rem,3.4vw,2.8rem)] leading-none text-floresta/70">{m.title}</span>
                <span className="mt-3 text-lg leading-snug text-muted-foreground">{m.tagline}</span>
                <span className="mt-auto flex items-center gap-3 pt-8 text-sm text-muted-foreground">
                  <PixelLeaf className="h-4 w-5 opacity-60" />
                  Só publicamos quando houver fonte, período, método e estado de erro revisados.
                </span>
              </li>
            ),
          )}
        </ul>
        <div className="mt-10 flex items-center gap-4 text-muted-foreground">
          <Guardian mood="idle" pixels={false} className="size-14" />
          <p className="max-w-lg">“Vamos ler o que a Terra tem para contar.” Cada experiência funciona sozinha e mostra a fonte de cada número.</p>
        </div>
      </section>
    </>
  );
}
