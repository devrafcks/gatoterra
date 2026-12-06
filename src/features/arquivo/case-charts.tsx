"use client";

import { SeriesBars } from "@/components/terra/series-bars";
import { DETER_CASES, FIRE } from "@/content/history";

const NOW_YEAR = new Date().getUTCFullYear();

export function CaseFire({ slug }: { slug: string }) {
  const values = FIRE.cases[slug] ?? [];
  const peak = values.indexOf(Math.max(...values));
  return (
    <SeriesBars
      caption={`Focos do satélite de referência por ano no caso ${slug}`}
      unit="focos"
      tone="var(--brasa)"
      focusTone="var(--floresta)"
      every={2}
      initial={peak}
      items={FIRE.years.map((y, i) => ({ key: String(y), label: String(y).slice(2), long: String(y), value: values[i] ?? null, note: i === peak ? "o ano com mais focos" : undefined }))}
    />
  );
}

export function CaseDeter({ slug }: { slug: string }) {
  const byYear = DETER_CASES.cases[slug] ?? {};
  const years = Object.keys(byYear).map(Number).sort((a, b) => a - b);
  if (!years.length) return <p className="text-sm text-muted-foreground">Sem alertas DETER publicados para estes municípios.</p>;
  const items = [];
  for (let y = years[0]; y <= years.at(-1)!; y++) {
    const v = byYear[String(y)];
    items.push({
      key: String(y),
      label: String(y).slice(2),
      long: String(y),
      value: v === undefined ? 0 : v * 100,
      note: y === years[0] ? "primeiro ano da série pública, parcial" : y === NOW_YEAR ? "ano em curso, parcial" : undefined,
    });
  }
  return (
    <SeriesBars
      caption={`Área em alerta DETER por ano no caso ${slug}`}
      unit="ha"
      tone="var(--floresta)"
      initial={items.length - 2}
      items={items}
    />
  );
}

export function CaseSpark({ slug }: { slug: string }) {
  const values = FIRE.cases[slug] ?? [];
  const max = Math.max(1, ...values);
  const pts = values.map((v, i) => `${(i / Math.max(1, values.length - 1)) * 100},${30 - (v / max) * 28}`).join(" ");
  return (
    <svg viewBox="0 0 100 32" preserveAspectRatio="none" aria-hidden className="h-10 w-full">
      <polyline points={`0,32 ${pts} 100,32`} fill="var(--brasa)" fillOpacity="0.12" stroke="none" />
      <polyline points={pts} fill="none" stroke="var(--brasa)" strokeWidth="1.4" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
    </svg>
  );
}
