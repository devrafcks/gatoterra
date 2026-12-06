#!/usr/bin/env node
/**
 * Builds the historical tables the site serves from public/data/ (committed):
 *
 *   fogo-historico.json  INPE Programa Queimadas, reference-satellite detections
 *                        2003 → last full year, by month, state, biome and case
 *   prodes.json          INPE PRODES increments by biome, state, protected area
 *   prodes-municipios.json  the same, per municipality (loaded on demand)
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

/**
 * PRODES increments as the official TerraBrasilis dashboard publishes them
 * (static JSON per biome): area per period, by state, municipality,
 * conservation unit and indigenous land. Summing WFS polygons is not used:
 * the dashboard files are INPE's own aggregation.
 */
const DASH = "https://terrabrasilis.dpi.inpe.br/app/prodes/dashboard/deforestation/files/";
const PRODES = [
  { biome: "Amazônia", slug: "amazonia", file: "prodes_amazon" },
  { biome: "Cerrado", slug: "cerrado", file: "prodes_cerrado" },
  { biome: "Caatinga", slug: "caatinga", file: "prodes_caatinga" },
  { biome: "Mata Atlântica", slug: "mata-atlantica", file: "prodes_mata_atlantica" },
  { biome: "Pantanal", slug: "pantanal", file: "prodes_pantanal" },
  { biome: "Pampa", slug: "pampa", file: "prodes_pampa" },
];

async function prodes() {
  const r1 = (x) => Math.round(x * 10) / 10;
  const out = { source: `${DASH}data/`, generatedAt: new Date().toISOString(), biomes: [] };
  const mun = { source: `${DASH}data/`, generatedAt: out.generatedAt, biomes: {} };
  for (const p of PRODES) {
    const data = await (await get(`${DASH}data/${p.file}.json`)).json();
    const names = await (await get(`${DASH}config/loinames/${p.file}.json`)).json();
    const lookup = {};
    for (const l of names.lois) for (const n of l.loinames) lookup[`${l.gid}:${n.gid}`] = n;
    const periods = data.periods
      .map((per) => ({ from: per.startDate.year, to: per.endDate.year, features: per.features }))
      .sort((a, b) => a.to - b.to || a.from - b.from);
    const bio = { biome: p.biome, slug: p.slug, periods: [], uf: {}, ucKm2: [], tiKm2: [] };
    const munAreas = {};
    periods.forEach((per, i) => {
      let total = 0, uc = 0, ti = 0;
      for (const f of per.features) {
        const a = f.areas.reduce((s, x) => s + x.area, 0);
        if (f.loi === 1) {
          total += a;
          const name = lookup[`1:${f.loiname}`]?.loiname ?? String(f.loiname);
          (bio.uf[name] ??= Array(periods.length).fill(0))[i] += a;
        } else if (f.loi === 2) {
          const code = lookup[`2:${f.loiname}`]?.codibge;
          if (code) (munAreas[code] ??= Array(periods.length).fill(0))[i] += a;
        } else if (f.loi === 3) uc += a;
        else if (f.loi === 4) ti += a;
      }
      bio.periods.push({ from: per.from, to: per.to, km2: r1(total) });
      bio.ucKm2.push(r1(uc));
      bio.tiKm2.push(r1(ti));
    });
    for (const k of Object.keys(bio.uf)) bio.uf[k] = bio.uf[k].map(r1);
    mun.biomes[p.slug] = { periods: bio.periods.map((x) => [x.from, x.to]), areas: Object.fromEntries(Object.entries(munAreas).map(([k, v]) => [k, v.map((x) => Math.round(x * 100) / 100)])) };
    out.biomes.push(bio);
    console.log(p.biome, bio.periods.length, "períodos", Object.keys(munAreas).length, "municípios");
  }
  save("prodes.json", out);
  save("prodes-municipios.json", mun);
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
