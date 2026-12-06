import type { Metadata } from "next";
import { ArrowUpRight } from "lucide-react";
import { PageIntro } from "@/components/layout/page-intro";
import { BeforeAfter } from "@/components/terra/before-after";
import { Related } from "@/components/terra/related";
import { SourceLine } from "@/components/terra/source-line";
import { GIBS_LAYER, LAYER_LABEL, PAIRS } from "@/content/pairs";
import { fmtDate } from "@/lib/format";
import { socialMeta } from "@/lib/site";

const TITLE = "O Que Já Foi Verde: a mesma paisagem em duas épocas";
const DESC = "Cinco paisagens brasileiras vistas pelo mesmo satélite, na mesma estação, com anos de distância. Arraste para comparar e leia o que mudou, com a fonte de cada mudança.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  alternates: { canonical: "/memoria/antes-e-depois/" },
  ...socialMeta({ title: TITLE, description: DESC, path: "/memoria/antes-e-depois/", image: "/og/antes-e-depois.png" }),
};

const fmtCoord = (v: number, pos: string, neg: string) => `${Math.abs(v).toFixed(2).replace(".", ",")}° ${v < 0 ? neg : pos}`;

export default function Page() {
  return (
    <>
      <PageIntro
        crumbs={[
          { href: "/memoria/", label: "Memória" },
          { href: "/memoria/antes-e-depois/", label: "O Que Já Foi Verde" },
        ]}
        eyebrow="Memória · Experiência 03"
        title="O Que Já Foi Verde"
        lead="Toda paisagem guarda a memória do que já foi. Mesmo enquadramento, mesmo sensor, mesma época do ano: arraste a divisória ou use as setas do teclado."
      >
        <nav aria-label="Paisagens" className="mt-8 flex flex-wrap gap-2">
          {PAIRS.map((p, i) => (
            <a key={p.slug} href={`#${p.slug}`} className="rounded-full border border-papel/30 bg-white/10 px-3.5 py-1.5 text-sm text-papel backdrop-blur-sm transition-colors hover:bg-papel hover:text-floresta">
              <span className="meta mr-1.5 text-muted-foreground">{String(i + 1).padStart(2, "0")}</span>
              {p.title}
            </a>
          ))}
        </nav>
      </PageIntro>

      <ol className="mx-auto mt-14 grid max-w-[88rem] grid-cols-1 gap-24 px-4 sm:px-6">
        {PAIRS.map((p, i) => (
          <li key={p.slug} id={p.slug} className="min-w-0 scroll-mt-28">
            <article aria-labelledby={`${p.slug}-t`} className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)] lg:items-start">
              <BeforeAfter pair={p} priority={i === 0} className={i % 2 ? "lg:order-2" : ""} />
              <div className="lg:sticky lg:top-28">
                <p className="meta text-folha">
                  {String(i + 1).padStart(2, "0")} · {p.biomeLabel} · {LAYER_LABEL[p.layer]}
                </p>
                <h2 id={`${p.slug}-t`} className="display mt-3 text-[clamp(2.2rem,4vw,3.4rem)]">
                  {p.title}
                </h2>
                <p className="mt-1 font-serif text-xl text-muted-foreground italic">{p.place}</p>
                <p className="mt-5 text-lg leading-relaxed">{p.summary}</p>
                <p className="mt-4 leading-relaxed text-muted-foreground">{p.reading}</p>
                <dl className="mt-6 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-border pt-5 text-sm">
                  <div>
                    <dt className="meta text-muted-foreground">Antes</dt>
                    <dd className="mt-0.5 tabular">{fmtDate(p.before)}</dd>
                  </div>
                  <div>
                    <dt className="meta text-muted-foreground">Depois</dt>
                    <dd className="mt-0.5 tabular">{fmtDate(p.after)}</dd>
                  </div>
                  <div className="col-span-2">
                    <dt className="meta text-muted-foreground">Recorte</dt>
                    <dd className="mt-0.5 tabular">
                      {fmtCoord(p.bbox[1], "N", "S")} a {fmtCoord(p.bbox[3], "N", "S")} · {fmtCoord(p.bbox[0], "L", "O")} a {fmtCoord(p.bbox[2], "L", "O")}
                    </dd>
                  </div>
                </dl>
                <a href={p.evidence.url} target="_blank" rel="noopener noreferrer" className="btn btn-outline mt-6">
                  {p.evidence.label} <ArrowUpRight className="size-4" aria-hidden />
                </a>
                <SourceLine className="mt-5" sourceId="nasa-gibs" extra={`MODIS Terra · 250 m · ${GIBS_LAYER[p.layer]}`} />
              </div>
            </article>
          </li>
        ))}
      </ol>

      <section aria-labelledby="ler" className="mx-auto mt-24 max-w-[88rem] px-4 sm:px-6">
        <div className="forest grid gap-8 rounded-2xl p-7 sm:p-10 lg:grid-cols-3">
          <h2 id="ler" className="display text-[clamp(2rem,3.6vw,3rem)] text-papel">Como ler uma comparação</h2>
          <p className="leading-relaxed text-papel/85">
            Cor diferente nem sempre é perda. Estação do ano, nuvens finas, fumaça e o processamento da imagem também mudam a cor. Por isso cada par usa a mesma época do ano e aponta para a medição oficial da mudança.
          </p>
          <p className="leading-relaxed text-papel/85">
            A imagem tem pixels de 250 metros: mostra o padrão da paisagem, não lotes nem propriedades. Ela ilustra uma mudança documentada pelo MapBiomas e pelo INPE; não é a medição dela.
          </p>
        </div>
      </section>
      <Related slugs={["relogio", "dimensao", "biomas"]} />
    </>
  );
}
