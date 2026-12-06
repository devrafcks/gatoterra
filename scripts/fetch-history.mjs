#!/usr/bin/env node
/**
 * Builds the historical tables the site serves from public/data/ (committed):
 *
 *   fogo-historico.json  INPE Programa Queimadas, reference-satellite detections
 *                        2003 → last full year, by month, state, biome and case
 *   prodes.json          INPE PRODES yearly deforestation by biome and state,
 *                        plus the accumulated baseline layer of each biome
 *   deter-casos.json     INPE DETER alert area per year in the case municipalities
 *
 *   npm run history
 *
 * Downloads about 250 MB once; needs `unzip` on PATH (Git Bash has it).
 */
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const only = process.argv[2];
const REF = "https://dataserver-coids.inpe.br/queimadas/queimadas/focos/csv/anual/Brasil_sat_ref/";
const WFS = "https://terrabrasilis.dpi.inpe.br/geoserver/ows";
const LAST_YEAR = new Date().getUTCFullYear() - 1;

/** Case studies: municipality names as INPE writes them, and IBGE codes for DETER. */
export const CASES = [
  { slug: "br-163-novo-progresso", uf: "PARÁ", mun: ["NOVO PROGRESSO"], ibge: ["1505031"] },
  { slug: "ponta-do-abuna", uf: "RONDÔNIA", mun: ["PORTO VELHO"], ibge: ["1100205"] },
  { slug: "querencia", uf: "MATO GROSSO", mun: ["QUERÊNCIA"], ibge: ["5107065"] },
  { slug: "oeste-baiano", uf: "BAHIA", mun: ["LUÍS EDUARDO MAGALHÃES", "LUIS EDUARDO MAGALHAES", "SÃO DESIDÉRIO"], ibge: ["2919553", "2928901"] },
  { slug: "pantanal-2020", uf: "MATO GROSSO", mun: ["POCONÉ", "BARÃO DE MELGAÇO"], ibge: ["5106505", "5101605"] },
];

const UF = {
  "ACRE": "AC", "ALAGOAS": "AL", "AMAPÁ": "AP", "AMAZONAS": "AM", "BAHIA": "BA", "CEARÁ": "CE", "DISTRITO FEDERAL": "DF",
  "ESPÍRITO SANTO": "ES", "GOIÁS": "GO", "MARANHÃO": "MA", "MATO GROSSO": "MT", "MATO GROSSO DO SUL": "MS", "MINAS GERAIS": "MG",
  "PARÁ": "PA", "PARAÍBA": "PB", "PARANÁ": "PR", "PERNAMBUCO": "PE", "PIAUÍ": "PI", "RIO DE JANEIRO": "RJ", "RIO GRANDE DO NORTE": "RN",
  "RIO GRANDE DO SUL": "RS", "RONDÔNIA": "RO", "RORAIMA": "RR", "SANTA CATARINA": "SC", "SÃO PAULO": "SP", "SERGIPE": "SE", "TOCANTINS": "TO",
};

async function get(url, tries = 4) {
  for (let i = 1; ; i++) {
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`${res.status} ${url}`);
      return res;
    } catch (err) {
      if (i >= tries) throw err;
      await new Promise((r) => setTimeout(r, 2000 * i));
    }
  }
}

function save(name, data) {
  const path = join(root, "public/data", name);
  writeFileSync(path, JSON.stringify(data));
  console.log("wrote", name, `${(JSON.stringify(data).length / 1024).toFixed(0)} KB`);
}

async function fire() {
  const tmp = mkdtempSync(join(tmpdir(), "gt-fogo-"));
  const years = [];
  const out = { source: REF, generatedAt: new Date().toISOString(), years, total: [], months: [], uf: {}, biome: {}, cases: {} };
  for (const c of CASES) out.cases[c.slug] = [];
  try {
    for (let y = 2003; y <= LAST_YEAR; y++) {
      const zip = join(tmp, `${y}.zip`);
      const res = await get(`${REF}focos_br_ref_${y}.zip`).catch(() => null);
      if (!res) {
        console.log("skip", y);
        continue;
      }
      writeFileSync(zip, Buffer.from(await res.arrayBuffer()));
      const text = execFileSync("unzip", ["-p", zip], { maxBuffer: 1 << 30 }).toString("utf8");
      rmSync(zip);
      const lines = text.split(/\r?\n/);
      const head = lines[0].split(",").map((s) => s.trim());
      const iT = head.indexOf("data_pas"), iUf = head.indexOf("estado"), iMun = head.indexOf("municipio"), iBio = head.indexOf("bioma");
      const i = years.length;
      years.push(y);
      out.total.push(0);
      out.months.push(Array(12).fill(0));
      for (const k of Object.keys(out.uf)) out.uf[k].push(0);
      for (const k of Object.keys(out.biome)) out.biome[k].push(0);
      for (const c of CASES) out.cases[c.slug].push(0);
      for (let k = 1; k < lines.length; k++) {
        const row = lines[k];
        if (!row) continue;
        const c = row.split(",");
        const m = Number(c[iT]?.trim().slice(5, 7));
        if (!(m >= 1 && m <= 12)) continue;
        out.total[i]++;
        out.months[i][m - 1]++;
        const ufName = c[iUf]?.trim().toUpperCase();
        const uf = UF[ufName];
        if (uf) (out.uf[uf] ??= Array(years.length).fill(0))[i]++;
        const b = c[iBio]?.trim();
        if (b) (out.biome[b] ??= Array(years.length).fill(0))[i]++;
        const mun = c[iMun]?.trim().toUpperCase();
        for (const cs of CASES) if (cs.uf === ufName && cs.mun.includes(mun)) out.cases[cs.slug][i]++;
      }
      console.log("fogo", y, out.total[i]);
    }
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
  save("fogo-historico.json", out);
}

async function wfsAll(typeName, props) {
  const rows = [];
  const page = 50000;
  for (let start = 0; ; start += page) {
    const q = new URLSearchParams({
      service: "WFS", version: "2.0.0", request: "GetFeature", typeName, outputFormat: "application/json",
      propertyName: props.join(","), count: String(page), startIndex: String(start), sortBy: props[0],
    });
    const json = await (await get(`${WFS}?${q}`)).json();
    for (const f of json.features) rows.push(f.properties);
    process.stdout.write(`\r${typeName} ${rows.length}   `);
    if (json.features.length < page) break;
  }
  process.stdout.write("\n");
  return rows;
}

const PRODES = [
  { biome: "Amazônia", yearly: "prodes-amazon-nb:yearly_deforestation_biome", base: "prodes-amazon-nb:accumulated_deforestation_2007_biome" },
  { biome: "Cerrado", yearly: "prodes-cerrado-nb:yearly_deforestation", base: "prodes-cerrado-nb:accumulated_deforestation_2000" },
  { biome: "Caatinga", yearly: "prodes-caatinga-nb:yearly_deforestation", base: "prodes-caatinga-nb:accumulated_deforestation_2000" },
  { biome: "Mata Atlântica", yearly: "prodes-mata-atlantica-nb:yearly_deforestation", base: "prodes-mata-atlantica-nb:accumulated_deforestation_2000" },
  { biome: "Pantanal", yearly: "prodes-pantanal-nb:yearly_deforestation", base: "prodes-pantanal-nb:accumulated_deforestation_2000" },
  { biome: "Pampa", yearly: "prodes-pampa-nb:yearly_deforestation", base: "prodes-pampa-nb:accumulated_deforestation_2000" },
];

async function prodes() {
  const out = { source: "https://terrabrasilis.dpi.inpe.br/", generatedAt: new Date().toISOString(), biomes: [] };
  for (const p of PRODES) {
    const rows = await wfsAll(p.yearly, ["year", "state", "area_km"]);
    const byYear = {};
    const byState = {};
    for (const r of rows) {
      const y = Number(r.year);
      const a = Number(r.area_km);
      if (!Number.isFinite(y) || !Number.isFinite(a)) continue;
      byYear[y] = (byYear[y] ?? 0) + a;
      const s = String(r.state ?? "").trim().toUpperCase();
      if (s) (byState[s] ??= {})[y] = (byState[s][y] ?? 0) + a;
    }
    let baseKm2 = null;
    let baseYear = null;
    try {
      const base = await wfsAll(p.base, ["area_km"]);
      baseKm2 = base.reduce((s, r) => s + (Number(r.area_km) || 0), 0);
      baseYear = Number(p.base.match(/(\d{4})/)[1]);
    } catch (err) {
      console.log("no base for", p.biome, err.message);
    }
    const round = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, Math.round(v * 10) / 10]));
    out.biomes.push({
      biome: p.biome, layer: p.yearly, baseLayer: p.base, baseYear, baseKm2: baseKm2 === null ? null : Math.round(baseKm2),
      byYear: round(byYear), byState: Object.fromEntries(Object.entries(byState).map(([k, v]) => [k, round(v)])),
    });
    console.log(p.biome, Object.keys(byYear).length, "anos");
  }
  save("prodes.json", out);
}

async function deter() {
  const out = { source: `${WFS} (deter-amz, deter-cerrado-nb)`, generatedAt: new Date().toISOString(), cases: {} };
  for (const c of CASES) {
    const byYear = {};
    for (const layer of ["deter-amz:deter_amz", "deter-cerrado-nb:deter_cerrado"]) {
      const amz = layer.startsWith("deter-amz");
      // The Cerrado layer has no IBGE code: match by name.
      for (const code of amz ? c.ibge : c.mun) {
        const q = new URLSearchParams({
          service: "WFS", version: "2.0.0", request: "GetFeature", typeName: layer, outputFormat: "application/json",
          propertyName: "view_date,areamunkm,classname", CQL_FILTER: amz ? `mun_geocod='${code}'` : `strToUpperCase(municipality)='${code}'`,
        });
        try {
          const json = await (await get(`${WFS}?${q}`, 2)).json();
          for (const f of json.features) {
            const y = String(f.properties.view_date ?? "").slice(0, 4);
            const a = Number(f.properties.areamunkm);
            if (y && Number.isFinite(a)) byYear[y] = Math.round(((byYear[y] ?? 0) + a) * 100) / 100;
          }
        } catch (err) {
          console.log("deter", layer, code, err.message.slice(0, 80));
        }
      }
    }
    out.cases[c.slug] = byYear;
    console.log("deter", c.slug, Object.keys(byYear).length, "anos");
  }
  save("deter-casos.json", out);
}

if (!only || only === "fogo") await fire();
if (!only || only === "prodes") await prodes();
if (!only || only === "deter") await deter();
