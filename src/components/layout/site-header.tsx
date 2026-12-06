"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ArrowRight, Menu } from "lucide-react";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { DOMAINS, modulesOf, type Module } from "@/content/modules";
import { DomainGlyph } from "@/components/terra/domain-glyph";
import { SearchButton } from "./search-button";
import { Wordmark } from "./wordmark";
import { cn } from "@/lib/utils";

function Soon() {
  return <span className="meta rounded-full border border-border px-1.5 py-px text-[0.6rem] text-muted-foreground">em preparação</span>;
}

function ModuleRow({ m }: { m: Module }) {
  const body = (
    <>
      <span className="flex items-center gap-2 font-medium text-foreground">
        {m.title} {m.status !== "pronto" && <Soon />}
      </span>
      <span className="mt-0.5 block text-[0.83rem] leading-snug text-muted-foreground">{m.tagline}</span>
    </>
  );
  if (m.status !== "pronto") return <div className="rounded-lg p-3 opacity-80">{body}</div>;
  return (
    <NavigationMenuLink render={<Link href={m.href} />} className="block rounded-lg p-3 hover:bg-muted focus:bg-muted">
      {body}
    </NavigationMenuLink>
  );
}

export function SiteHeader() {
  const pathname = usePathname() ?? "/";
  const [open, setOpen] = useState(false);
  const active = DOMAINS.find((d) => pathname.startsWith(`/${d.slug}`))?.slug;

  return (
    <header className="sticky top-0 z-40 bg-frame/95 backdrop-blur-md">
      <div className="mx-auto flex h-[4.5rem] max-w-[92rem] items-center gap-3 px-4 sm:px-7">
        <Wordmark onDark />

        <NavigationMenu className="ml-6 hidden lg:flex" aria-label="Domínios">
          <NavigationMenuList className="gap-0.5">
            {DOMAINS.map((d) => (
              <NavigationMenuItem key={d.slug}>
                <NavigationMenuTrigger
                  className={cn(
                    "h-9 rounded-full bg-transparent px-3.5 text-[0.95rem] font-medium text-papel/85 hover:bg-white/10 hover:text-papel focus:bg-white/10 focus:text-papel data-popup-open:bg-white/12 data-popup-open:text-papel data-popup-open:hover:bg-white/15 data-open:bg-white/12 data-open:text-papel data-open:hover:bg-white/15 data-open:focus:bg-white/15",
                    active === d.slug && "text-papel underline decoration-broto decoration-2 underline-offset-[9px]",
                  )}
                >
                  {d.name}
                </NavigationMenuTrigger>
                <NavigationMenuContent className="p-0">
                  <div className="grid w-[min(44rem,92vw)] grid-cols-[15rem_1fr]">
                    <div className="forest flex flex-col justify-between gap-6 p-5">
                      <div>
                        <DomainGlyph domain={d.slug} className="size-9 text-broto" />
                        <p className="mt-3 font-serif text-[1.65rem] leading-[1.05]">{d.question}</p>
                        <p className="mt-2 text-sm leading-relaxed text-papel/85">{d.description}</p>
                      </div>
                      <NavigationMenuLink
                        render={<Link href={`/${d.slug}/`} />}
                        className="w-fit gap-1.5 rounded-full bg-papel px-3.5 py-1.5 text-sm font-medium text-floresta hover:bg-white focus:bg-white"
                      >
                        Abrir {d.name} <ArrowRight className="size-3.5" />
                      </NavigationMenuLink>
                    </div>
                    <ul className="grid content-start gap-0.5 p-2">
                      {modulesOf(d.slug).map((m) => (
                        <li key={m.slug}>
                          <ModuleRow m={m} />
                        </li>
                      ))}
                    </ul>
                  </div>
                </NavigationMenuContent>
              </NavigationMenuItem>
            ))}
          </NavigationMenuList>
        </NavigationMenu>

        <div className="ml-auto flex items-center gap-1.5">
          <SearchButton onDark />
          <Link href="/territorios/meu-territorio/" className="btn-sun ml-1 hidden h-11! pl-4! text-[0.9rem] md:inline-flex">
            Explore seu território
            <span className="btn-sun-dot size-8!">
              <ArrowRight className="size-4" aria-hidden />
            </span>
          </Link>
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger render={<Button variant="ghost" size="icon" className="size-10 text-papel hover:bg-white/10 hover:text-papel lg:hidden" aria-label="Abrir menu" />}>
              <Menu />
            </SheetTrigger>
            <SheetContent side="right" className="w-[min(24rem,92vw)] overflow-y-auto bg-papel p-0">
              <SheetHeader className="border-b border-border px-5 py-4">
                <SheetTitle className="font-serif text-3xl font-normal">Mapa do observatório</SheetTitle>
              </SheetHeader>
              <nav aria-label="Menu principal" className="px-3 pb-8">
                <Accordion defaultValue={active ? [active] : []}>
                  {DOMAINS.map((d) => (
                    <AccordionItem key={d.slug} value={d.slug}>
                      <AccordionTrigger className="px-2 py-3.5 text-base font-medium hover:no-underline">
                        <span className="flex items-center gap-3">
                          <DomainGlyph domain={d.slug} className="size-6 text-folha" />
                          {d.name}
                        </span>
                      </AccordionTrigger>
                      <AccordionContent className="pb-3">
                        <ul className="grid gap-0.5 pl-2">
                          <li>
                            <Link href={`/${d.slug}/`} onClick={() => setOpen(false)} className="block rounded-lg px-3 py-2 text-sm text-muted-foreground hover:bg-muted">
                              {d.question}
                            </Link>
                          </li>
                          {modulesOf(d.slug).map((m) => (
                            <li key={m.slug}>
                              {m.status === "pronto" ? (
                                <Link href={m.href} onClick={() => setOpen(false)} className="block rounded-lg px-3 py-2.5 font-medium hover:bg-muted">
                                  {m.title}
                                </Link>
                              ) : (
                                <span className="flex items-center gap-2 px-3 py-2.5 text-muted-foreground">
                                  {m.title} <Soon />
                                </span>
                              )}
                            </li>
                          ))}
                        </ul>
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
                <Link href="/territorios/meu-territorio/" onClick={() => setOpen(false)} className="btn btn-primary mt-6 w-full justify-between pr-1">
                  Explore seu território
                  <span className="btn-cap">
                    <ArrowRight className="size-4" aria-hidden />
                  </span>
                </Link>
                <ul className="mt-5 grid gap-1 border-t border-border pt-4 text-sm">
                  {[
                    ["/sobre/", "Sobre o Gatoterra"],
                    ["/ciencia/fontes/", "Fontes e licenças"],
                    ["/privacidade/", "Privacidade"],
                  ].map(([href, label]) => (
                    <li key={href}>
                      <Link href={href} onClick={() => setOpen(false)} className="block rounded-lg px-3 py-2 text-muted-foreground hover:bg-muted">
                        {label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
