import type { Metadata } from "next";
import { PageIntro } from "@/components/layout/page-intro";
import { Related } from "@/components/terra/related";
import { GLOSSARY } from "@/content/glossary";
import { socialMeta } from "@/lib/site";

const TITLE = "Glossário ambiental: foco de calor, área queimada, alerta, bioma";
const DESC = "Os termos que mudam a leitura de um número ambiental, com o que cada um é e, principalmente, o que não é.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  alternates: { canonical: "/ciencia/glossario/" },
  ...socialMeta({ title: TITLE, description: DESC, path: "/ciencia/glossario/" }),
};

export default function Page() {
  const terms = [...GLOSSARY].sort((a, b) => a.term.localeCompare(b.term, "pt-BR"));
  return (
    <>
      <PageIntro
        crumbs={[
          { href: "/ciencia/", label: "Ciência" },
          { href: "/ciencia/glossario/", label: "Glossário" },
        ]}
        eyebrow="Ciência · Palavras com peso"
        title="Glossário"
        lead="Uma palavra trocada muda o sentido de um número. Cada termo traz o que ele é e o que ele não é."
      >
        <nav aria-label="Termos" className="mt-8 flex flex-wrap gap-2">
          {terms.map((t) => (
            <a key={t.slug} href={`#${t.slug}`} className="rounded-full border border-papel/30 bg-white/10 px-3.5 py-1.5 text-sm text-papel backdrop-blur-sm transition-colors hover:bg-papel hover:text-floresta">
              {t.term}
            </a>
          ))}
        </nav>
      </PageIntro>
      <dl className="mx-auto mt-12 max-w-[88rem] divide-y divide-border border-y border-border px-4 sm:px-6">
        {terms.map((t) => (
          <div key={t.slug} id={t.slug} className="grid scroll-mt-28 gap-4 py-8 lg:grid-cols-[minmax(0,0.7fr)_minmax(0,1fr)_minmax(0,1fr)]">
            <dt className="font-serif text-[2.2rem] leading-none">{t.term}</dt>
            <dd className="leading-relaxed">{t.definition}</dd>
            <dd className="border-l-2 border-brasa/50 pl-4 leading-relaxed text-muted-foreground">
              <span className="meta block text-brasa">O que não é</span>
              {t.notThis}
            </dd>
          </div>
        ))}
      </dl>
      <Related slugs={["metodologia", "fontes", "focos"]} />
    </>
  );
}
