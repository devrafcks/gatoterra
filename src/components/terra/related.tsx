import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { moduleBySlug } from "@/content/modules";
import { DomainGlyph } from "./domain-glyph";

/** "Continue explorando": two or three related experiences. */
export function Related({ slugs }: { slugs: string[] }) {
  const items = slugs.map(moduleBySlug).filter((m) => m.status === "pronto");
  return (
    <section aria-labelledby="continue" className="mx-auto mt-24 max-w-[88rem] px-4 sm:px-6">
      <h2 id="continue" className="meta text-folha">
        Continue explorando
      </h2>
      <ul className="mt-4 grid gap-3 md:grid-cols-3">
        {items.map((m) => (
          <li key={m.slug}>
            <Link href={m.href} className="panel group flex h-full flex-col p-5 transition-colors hover:border-musgo">
              <DomainGlyph domain={m.domain} className="size-6 text-folha" />
              <span className="mt-4 font-serif text-[1.7rem] leading-none">{m.title}</span>
              <span className="mt-2 text-sm leading-snug text-muted-foreground">{m.tagline}</span>
              <span className="mt-auto flex items-center gap-1 pt-5 text-sm font-medium text-folha">
                Abrir <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
