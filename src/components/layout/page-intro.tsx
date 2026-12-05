import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { DEFAULT_PHOTO, DOMAIN_PHOTO as PHOTO } from "@/content/photos";
import { cn } from "@/lib/utils";

export interface Crumb {
  href: string;
  label: string;
}

export function Breadcrumb({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="Você está em" className="meta text-papel/80">
      <ol className="flex flex-wrap items-center gap-1.5">
        <li>
          <Link href="/" className="hover:text-papel">
            Início
          </Link>
        </li>
        {items.map((c, i) => (
          <li key={c.href} className="flex items-center gap-1.5">
            <ChevronRight className="size-3" aria-hidden />
            {i === items.length - 1 ? (
              <span aria-current="page" className="text-papel">
                {c.label}
              </span>
            ) : (
              <Link href={c.href} className="hover:text-papel">
                {c.label}
              </Link>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

/**
 * Page opening: a rounded forest photograph under a green veil, the
 * breadcrumb, a condensed headline and the lead in white. The photo follows
 * the domain of the first crumb unless one is given.
 */
export function PageIntro({
  crumbs,
  eyebrow,
  title,
  lead,
  children,
  aside,
  image,
  className,
}: {
  crumbs: Crumb[];
  eyebrow: string;
  title: React.ReactNode;
  lead?: React.ReactNode;
  children?: React.ReactNode;
  aside?: React.ReactNode;
  image?: string;
  className?: string;
}) {
  const domain = crumbs[0]?.href.split("/")[1] ?? "";
  const src = image ?? PHOTO[domain] ?? DEFAULT_PHOTO;
  return (
    <div className={cn("px-2.5 pt-2.5 sm:px-4 sm:pt-4", className)}>
      <header className="photo-band rounded-[1.5rem] px-5 pt-7 pb-10 sm:rounded-[1.9rem] sm:px-12 sm:pt-9 sm:pb-14">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt="" className="photo-band-img" fetchPriority="high" />
        <Breadcrumb items={crumbs} />
        <div className="mt-14 grid gap-8 sm:mt-20 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
          <div>
            <p className="meta text-broto">{eyebrow}</p>
            <h1 className="display mt-3 max-w-[18ch] text-[clamp(3rem,7.4vw,6.4rem)]">{title}</h1>
            {lead && <p className="mt-5 max-w-2xl text-lg leading-relaxed text-papel/90">{lead}</p>}
            {children}
          </div>
          {aside}
        </div>
      </header>
    </div>
  );
}

export function Section({ id, title, kicker, children, className }: { id: string; title: string; kicker?: string; children: React.ReactNode; className?: string }) {
  return (
    <section aria-labelledby={id} className={cn("mx-auto mt-20 max-w-[88rem] px-4 sm:mt-28 sm:px-6", className)}>
      {kicker && <p className="meta text-folha">{kicker}</p>}
      <h2 id={id} className="display mt-2 text-[clamp(2rem,4.4vw,3.4rem)]">
        {title}
      </h2>
      <div className="mt-8">{children}</div>
    </section>
  );
}
