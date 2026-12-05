"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { BookOpen, Leaf, MapPin, Wrench } from "lucide-react";
import { Command, CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { READY } from "@/content/modules";
import { BIOMES } from "@/content/biomes";
import { GLOSSARY } from "@/content/glossary";
import { loadMunicipios, searchMunicipios, type Municipio } from "@/lib/ibge";
import { fold } from "@/lib/format";

function wordFilter(value: string, search: string, keywords?: string[]) {
  const words = fold(search).split(/\s+/).filter(Boolean);
  if (!words.length) return 1;
  const title = fold(value);
  const rest = fold((keywords ?? []).join(" "));
  let score = 0;
  for (const w of words) {
    if (title.startsWith(w) || title.includes(" " + w)) score += 3;
    else if (title.includes(w)) score += 2;
    else if (rest.includes(w)) score += 1;
    else return 0;
  }
  return score / (words.length * 3);
}

/** Global search: tools, biomes, glossary terms and every municipality (IBGE index). */
export default function SearchDialog({ open, setOpen }: { open: boolean; setOpen: (open: boolean) => void }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [all, setAll] = useState<Municipio[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    loadMunicipios().then(setAll, () => setFailed(true));
  }, []);

  const cities = useMemo(() => (all && query.trim().length >= 2 ? searchMunicipios(all, query, 8) : []), [all, query]);

  const go = (href: string) => {
    setOpen(false);
    setQuery("");
    router.push(href);
  };

  return (
    <CommandDialog open={open} onOpenChange={setOpen} title="Buscar no Gatoterra" description="Procure um município, um bioma, uma ferramenta ou um termo.">
      <Command filter={(value, search, keywords) => (value.startsWith("mun:") ? 1 : wordFilter(value, search, keywords))}>
        <CommandInput placeholder="Município, bioma, ferramenta..." value={query} onValueChange={setQuery} />
        <CommandList>
          <CommandEmpty>{failed ? "O índice de municípios não carregou. Tente de novo." : "Nada encontrado com essas palavras."}</CommandEmpty>
          {cities.length > 0 && (
            <CommandGroup heading="Municípios">
              {cities.map((m) => (
                <CommandItem key={m.id} value={`mun:${m.id}`} onSelect={() => go(`/territorios/meu-territorio/?ibge=${m.id}`)}>
                  <MapPin />
                  <span>
                    {m.nome} <span className="text-muted-foreground">· {m.uf}</span>
                  </span>
                  <span className="meta ml-auto text-muted-foreground">{m.id}</span>
                </CommandItem>
              ))}
            </CommandGroup>
          )}
          <CommandGroup heading="Ferramentas">
            {READY.map((m) => (
              <CommandItem key={m.slug} value={m.title} keywords={[m.tagline, ...m.keywords]} onSelect={() => go(m.href)}>
                <Wrench /> {m.title}
              </CommandItem>
            ))}
          </CommandGroup>
          <CommandGroup heading="Biomas">
            {BIOMES.map((b) => (
              <CommandItem key={b.slug} value={b.name} keywords={["bioma", b.epithet]} onSelect={() => go(`/territorios/biomas/${b.slug}/`)}>
                <Leaf /> {b.name}
              </CommandItem>
            ))}
          </CommandGroup>
          <CommandGroup heading="Glossário">
            {GLOSSARY.map((t) => (
              <CommandItem key={t.slug} value={t.term} keywords={["glossario", "o que é"]} onSelect={() => go(`/ciencia/glossario/#${t.slug}`)}>
                <BookOpen /> {t.term}
              </CommandItem>
            ))}
          </CommandGroup>
        </CommandList>
      </Command>
    </CommandDialog>
  );
}
