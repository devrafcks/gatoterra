"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import { cn } from "@/lib/utils";

const loadDialog = () => import("./search-dialog");
const SearchDialog = dynamic(loadDialog, { ssr: false });

/** Search button; the palette and its index load only when someone reaches for it. */
export function SearchButton({ className, onDark }: { className?: string; onDark?: boolean }) {
  const [open, setOpen] = useState(false);
  const [wanted, setWanted] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setWanted(true);
        setOpen((o) => !o);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      <button
        type="button"
        onPointerEnter={() => void loadDialog()}
        onFocus={() => void loadDialog()}
        onClick={() => {
          setWanted(true);
          setOpen(true);
        }}
        className={cn(
          "inline-flex h-10 items-center gap-2 rounded-full border px-3 text-sm transition-colors sm:pr-2",
          onDark ? "border-white/20 bg-white/5 text-papel/85 hover:border-white/40 hover:text-papel" : "border-border bg-card/70 text-muted-foreground hover:border-musgo hover:text-floresta",
          className,
        )}
        aria-label="Buscar município, bioma ou ferramenta"
      >
        <Search className="size-4" aria-hidden />
        <span className="hidden sm:inline">Buscar</span>
        <kbd className={cn("meta hidden rounded-md border px-1.5 py-0.5 text-[0.62rem] sm:inline", onDark ? "border-white/20 bg-white/10" : "border-border bg-papel")}>Ctrl K</kbd>
      </button>
      {wanted && <SearchDialog open={open} setOpen={setOpen} />}
    </>
  );
}
