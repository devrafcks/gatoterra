"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { MapPin, Search } from "lucide-react";
import { loadMunicipios, searchMunicipios, type Municipio } from "@/lib/ibge";
import { cn } from "@/lib/utils";

/**
 * Territory combobox: accent-blind search over the static IBGE index, with
 * the UF and IBGE code on every option so homonyms are never ambiguous.
 * No geolocation is ever requested.
 */
export function MunicipioPicker({
  onSelect,
  placeholder = "Digite o nome do município",
  label = "Município",
  className,
  size = "md",
  autoFocus,
}: {
  onSelect: (m: Municipio) => void;
  placeholder?: string;
  label?: string;
  className?: string;
  size?: "md" | "lg";
  autoFocus?: boolean;
}) {
  const id = useId();
  const [all, setAll] = useState<Municipio[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const listRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    loadMunicipios().then(setAll, () => setFailed(true));
  }, []);

  const results = useMemo(() => (all ? searchMunicipios(all, q, 8) : []), [all, q]);

  function choose(m: Municipio) {
    setQ(`${m.nome} (${m.uf})`);
    setOpen(false);
    onSelect(m);
  }

  return (
    <div className={cn("relative", className)}>
      <label htmlFor={`${id}-input`} className="sr-only">
        {label}
      </label>
      <div
        className={cn(
          "flex items-center gap-2 rounded-full border border-input bg-card pl-4 shadow-[0_1px_0_rgb(38_62_43/0.04)] focus-within:border-folha focus-within:ring-2 focus-within:ring-folha/20",
          size === "lg" ? "h-14" : "h-12",
        )}
      >
        <Search className="size-4 shrink-0 text-muted-foreground" aria-hidden />
        <input
          id={`${id}-input`}
          role="combobox"
          aria-expanded={open && results.length > 0}
          aria-controls={`${id}-list`}
          aria-autocomplete="list"
          aria-activedescendant={open && results[active] ? `${id}-opt-${active}` : undefined}
          autoComplete="off"
          autoFocus={autoFocus}
          spellCheck={false}
          value={q}
          placeholder={failed ? "Índice indisponível, recarregue a página" : placeholder}
          onChange={(e) => {
            setQ(e.target.value);
            setOpen(true);
            setActive(0);
          }}
          onFocus={() => q && setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 120)}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setOpen(true);
              setActive((a) => Math.min(a + 1, results.length - 1));
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              setActive((a) => Math.max(a - 1, 0));
            } else if (e.key === "Enter" && open && results[active]) {
              e.preventDefault();
              choose(results[active]);
            } else if (e.key === "Escape") {
              setOpen(false);
            }
          }}
          className={cn("h-full min-w-0 flex-1 bg-transparent pr-4 outline-none placeholder:text-muted-foreground", size === "lg" && "text-lg")}
        />
      </div>
      {open && q.trim() && (
        <ul
          ref={listRef}
          id={`${id}-list`}
          role="listbox"
          aria-label="Municípios encontrados"
          className="absolute inset-x-0 top-[calc(100%+6px)] z-30 max-h-80 overflow-auto rounded-xl border border-border bg-popover p-1 shadow-[0_18px_40px_-18px_rgb(26_44_30/0.45)]"
        >
          {!all && !failed && <li className="px-3 py-2.5 text-sm text-muted-foreground">Carregando o índice do IBGE…</li>}
          {all && results.length === 0 && <li className="px-3 py-2.5 text-sm text-muted-foreground">Nenhum município com esse nome. Tente sem abreviar ou acrescente a UF.</li>}
          {results.map((m, i) => (
            <li
              key={m.id}
              id={`${id}-opt-${i}`}
              role="option"
              aria-selected={i === active}
              onMouseDown={(e) => {
                e.preventDefault();
                choose(m);
              }}
              onMouseEnter={() => setActive(i)}
              className={cn("flex cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2.5", i === active && "bg-muted")}
            >
              <MapPin className="size-4 shrink-0 text-folha" aria-hidden />
              <span className="min-w-0 flex-1 truncate">
                {m.nome} <span className="text-muted-foreground">· {m.uf}</span>
              </span>
              <span className="meta text-muted-foreground">{m.id}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
