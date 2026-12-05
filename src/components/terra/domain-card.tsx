import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Guardian } from "@/components/mascot/guardian";
import { modulesOf, type Domain } from "@/content/modules";
import { DOMAIN_PHOTO } from "@/content/photos";
import { cn } from "@/lib/utils";
import { DomainGlyph } from "./domain-glyph";

const MOOD = { monitor: "looking", memoria: "quiet", territorios: "idle", vida: "happy", ciencia: "looking" } as const;

/**
 * A domain as a field card: a forest photograph with the guardian keeping
 * watch, the domain's question, then every experience in it, numbered.
 * Experiences still in preparation are listed, dimmed, without a link.
 */
export function DomainCard({ d, className }: { d: Domain; className?: string }) {
  const mods = modulesOf(d.slug);
  return (
    <article className={cn("flex flex-col overflow-hidden rounded-[1.5rem] border border-border bg-card", className)}>
      <div className="photo-band relative flex min-h-44 items-end justify-between gap-4 px-6 pt-8 pb-6">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={DOMAIN_PHOTO[d.slug]} alt="" loading="lazy" className="photo-band-img" />
        <div className="relative">
          <DomainGlyph domain={d.slug} className="mb-3 size-7 text-broto" />
          <h3 className="display text-[2.3rem]">
            <Link href={`/${d.slug}/`} className="after:absolute after:inset-0 hover:underline hover:decoration-2 hover:underline-offset-4">
              {d.name}
            </Link>
          </h3>
          <p className="mt-2 max-w-[22ch] text-[0.95rem] leading-snug text-papel/90">{d.question}</p>
        </div>
        <Guardian mood={MOOD[d.slug]} outline className="relative -mb-7 size-28 shrink-0 drop-shadow-[0_10px_18px_rgb(5_14_8/0.45)]" />
      </div>
      <ul className="grid flex-1 content-start gap-1 p-3">
        {mods.map((m, i) => {
          const body = (
            <>
              <span className="meta pt-1 text-muted-foreground tabular">{String(i + 1).padStart(2, "0")}</span>
              <span>
                <span className="flex items-center gap-2 font-semibold tracking-[-0.01em]">
                  {m.title}
                  {m.status !== "pronto" && <span className="meta rounded-full border border-border px-1.5 py-px text-[0.58rem] font-normal text-muted-foreground">em preparação</span>}
                </span>
                <span className="mt-0.5 block text-sm leading-snug text-muted-foreground">{m.tagline}</span>
              </span>
              {m.status === "pronto" && <ArrowUpRight className="mt-1 size-4 text-folha transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden />}
            </>
          );
          return (
            <li key={m.slug}>
              {m.status === "pronto" ? (
                <Link href={m.href} className="group relative z-10 grid grid-cols-[2rem_1fr_auto] gap-x-2 rounded-xl px-3 py-3 transition-colors hover:bg-muted">
                  {body}
                </Link>
              ) : (
                <div className="grid grid-cols-[2rem_1fr_auto] gap-x-2 px-3 py-3 opacity-60">{body}</div>
              )}
            </li>
          );
        })}
      </ul>
    </article>
  );
}
