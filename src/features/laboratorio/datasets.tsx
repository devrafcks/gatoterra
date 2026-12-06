"use client";

import { Download, FileJson } from "lucide-react";
import { DETER_CASES, FIRE, generatedLabel, MONTHS, PRODES, UF_NAMES } from "@/content/history";
import { PAIRS } from "@/content/pairs";
import { downloadText, toCsv } from "@/lib/csv";
import { fmt } from "@/lib/format";

interface Dataset {
  id: string;
  title: string;
  what: string;
  source: string;
  generatedAt: string;
  json: string;
  columns: string[];
  rows: () => Record<string, unknown>[];
}

const DATASETS: Dataset[] = [
  {
    id: "fogo-anual",
    title: "Focos por ano, Brasil e biomas",
    what: `Focos do satélite de referência do INPE, ${FIRE.years[0]} a ${FIRE.years.at(-1)}, no Brasil e em cada bioma.`,
    source: FIRE.source,
    generatedAt: FIRE.generatedAt,
    json: "/data/fogo-historico.json",
    columns: ["ano", "brasil", ...Object.keys(FIRE.biome)],
    rows: () => FIRE.years.map((y, i) => ({ ano: y, brasil: FIRE.total[i], ...Object.fromEntries(Object.entries(FIRE.biome).map(([b, v]) => [b, v[i]])) })),
  },
  {
    id: "fogo-mensal",
    title: "Focos por mês",
    what: "O calendário do fogo: focos do satélite de referência em cada mês de cada ano, Brasil.",
    source: FIRE.source,
    generatedAt: FIRE.generatedAt,
    json: "/data/fogo-historico.json",
    columns: ["ano", ...MONTHS],
    rows: () => FIRE.years.map((y, i) => ({ ano: y, ...Object.fromEntries(MONTHS.map((m, k) => [m, FIRE.months[i][k]])) })),
  },
  {
    id: "fogo-uf",
    title: "Focos por estado e ano",
    what: "A mesma série anual, separada pelas 27 unidades da federação.",
    source: FIRE.source,
    generatedAt: FIRE.generatedAt,
    json: "/data/fogo-historico.json",
    columns: ["uf", "estado", ...FIRE.years.map(String)],
    rows: () => Object.entries(FIRE.uf).map(([uf, v]) => ({ uf, estado: UF_NAMES[uf], ...Object.fromEntries(FIRE.years.map((y, i) => [String(y), v[i]])) })),
  },
  {
    id: "prodes-biomas",
    title: "Desmatamento PRODES por bioma",
    what: "Incrementos de desmatamento por período, com a parte em unidades de conservação e terras indígenas. O primeiro período de cada bioma é acumulado.",
    source: PRODES.source,
    generatedAt: PRODES.generatedAt,
    json: "/data/prodes.json",
    columns: ["bioma", "de", "ate", "km2", "km2_em_ucs", "km2_em_tis"],
    rows: () => PRODES.biomes.flatMap((b) => b.periods.map((p, i) => ({ bioma: b.biome, de: p.from, ate: p.to, km2: p.km2, km2_em_ucs: b.ucKm2[i], km2_em_tis: b.tiKm2[i] }))),
  },
  {
    id: "prodes-estados",
    title: "Desmatamento PRODES por bioma e estado",
    what: "Os mesmos incrementos, separados por estado dentro de cada bioma.",
    source: PRODES.source,
    generatedAt: PRODES.generatedAt,
    json: "/data/prodes.json",
    columns: ["bioma", "estado", "de", "ate", "km2"],
    rows: () => PRODES.biomes.flatMap((b) => Object.entries(b.uf).flatMap(([estado, v]) => b.periods.map((p, i) => ({ bioma: b.biome, estado, de: p.from, ate: p.to, km2: v[i] })))),
  },
  {
    id: "casos",
    title: "Arquivo de Cicatrizes: séries dos casos",
    what: "Focos por ano e área em alerta DETER por ano nos municípios de cada estudo de caso.",
    source: `${FIRE.source} · ${DETER_CASES.source}`,
    generatedAt: DETER_CASES.generatedAt,
    json: "/data/deter-casos.json",
    columns: ["caso", "ano", "focos", "deter_ha"],
    rows: () =>
      PAIRS.flatMap((p) =>
        FIRE.years.map((y, i) => ({ caso: p.slug, ano: y, focos: FIRE.cases[p.slug]?.[i] ?? "", deter_ha: DETER_CASES.cases[p.slug]?.[String(y)] === undefined ? "" : Math.round(DETER_CASES.cases[p.slug][String(y)] * 100) })),
      ),
  },
];

export function Datasets() {
  return (
    <ul className="grid gap-4 lg:grid-cols-2">
      {DATASETS.map((d) => {
        const rows = d.rows();
        const preview = rows.slice(0, 4);
        const cols = d.columns.slice(0, 6);
        const download = () =>
          downloadText(
            `gatoterra-${d.id}.csv`,
            toCsv(rows, d.columns, {
              conjunto: d.title,
              fonte: d.source,
              gerado: d.generatedAt,
              metodo: "scripts/fetch-history.mjs (npm run history) no repositório do Gatoterra",
              licenca: "Dados abertos do INPE; tabela derivada sob MIT",
            }),
          );
        return (
          <li key={d.id} className="panel flex flex-col p-5 sm:p-6">
            <p className="meta text-folha">{fmt(rows.length)} linhas · {d.columns.length} colunas · gerado em {generatedLabel(d.generatedAt)}</p>
            <h3 className="mt-2 text-2xl">{d.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{d.what}</p>
            <div className="mt-4 overflow-x-auto rounded-lg border border-border">
              <table className="w-full text-left text-[0.75rem]">
                <thead className="bg-papel-2">
                  <tr>
                    {cols.map((c) => (
                      <th key={c} scope="col" className="px-2.5 py-1.5 font-bold whitespace-nowrap">{c}</th>
                    ))}
                    {d.columns.length > cols.length && <th scope="col" className="px-2.5 py-1.5 text-muted-foreground">…</th>}
                  </tr>
                </thead>
                <tbody>
                  {preview.map((r, i) => (
                    <tr key={i} className="border-t border-border">
                      {cols.map((c) => (
                        <td key={c} className="px-2.5 py-1.5 whitespace-nowrap tabular">{String(r[c] ?? "")}</td>
                      ))}
                      {d.columns.length > cols.length && <td className="px-2.5 py-1.5 text-muted-foreground">…</td>}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mt-auto flex flex-wrap gap-2 pt-5">
              <button type="button" onClick={download} className="btn btn-primary h-10 px-4 text-sm">
                <Download className="size-4" aria-hidden /> Baixar CSV
              </button>
              <a href={d.json} download className="btn btn-outline h-10 px-4 text-sm">
                <FileJson className="size-4" aria-hidden /> JSON de origem
              </a>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
