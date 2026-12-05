#!/usr/bin/env node
/**
 * Renders every raster brand asset from the same SVG source the site uses
 * (src/components/mascot/sprite.ts), so favicon, icons and Open Graph cards
 * never drift from the live drawing.
 *
 *   npm run assets
 *
 * Requires Microsoft Edge or Chrome installed (playwright-core drives the
 * system browser; nothing is downloaded). Fonts for the cards come from
 * Google Fonts at generation time only; the PNGs are committed.
 */
import { readFileSync } from "node:fs";
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";
import { guardianSvg, markSvg, TERRA } from "../src/components/mascot/sprite.ts";
import { BIOMES } from "../src/content/biomes.ts";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = (...p) => join(root, ...p);
const only = process.argv[2];
const FONT_CSS =
  "https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;600;700&family=IBM+Plex+Mono:wght@500&display=block";

async function save(path, data) {
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, data);
  console.log("wrote", path.replace(root, ".").replaceAll("\\", "/"));
}

async function launch() {
  for (const channel of ["msedge", "chrome"]) {
    try {
      return await chromium.launch({ channel });
    } catch {
      /* next */
    }
  }
  throw new Error("Instale o Microsoft Edge ou o Google Chrome para gerar os assets.");
}

async function renderSvg(page, svg, size) {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(`<html><body style="margin:0">${svg.replace(/width="\d+" height="\d+"/, `width="${size}" height="${size}"`)}</body></html>`);
  return page.screenshot({ omitBackground: true, clip: { x: 0, y: 0, width: size, height: size } });
}

function ico(pngs) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(pngs.length, 4);
  const dir = Buffer.alloc(16 * pngs.length);
  let offset = 6 + dir.length;
  pngs.forEach(({ size, data }, i) => {
    const o = i * 16;
    dir.writeUInt8(size, o);
    dir.writeUInt8(size, o + 1);
    dir.writeUInt16LE(1, o + 4);
    dir.writeUInt16LE(32, o + 6);
    dir.writeUInt32LE(data.length, o + 8);
    dir.writeUInt32LE(offset, o + 12);
    offset += data.length;
  });
  return Buffer.concat([header, dir, ...pngs.map((p) => p.data)]);
}

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const b64 = (path) => `data:image/jpeg;base64,${readFileSync(out(path)).toString("base64")}`;

/** Paper card: mono eyebrow, serif title, a forest panel with the guardian (or a photo). */
function ogHtml({ eyebrow, title, tagline, tint = TERRA.folha, mood = "idle", photo }) {
  const cat = guardianSvg({ mood, outline: true }, 300);
  const size = title.length > 34 ? 82 : title.length > 22 ? 96 : 118;
  return `<!doctype html><html><head><link rel="stylesheet" href="${FONT_CSS}"><style>
  *{box-sizing:border-box;margin:0}
  body{width:1200px;height:630px;overflow:hidden;background:${TERRA.papel};color:${TERRA.floresta};font-family:"Inter Tight",sans-serif;display:grid;grid-template-columns:1fr 430px}
  .l{padding:58px 40px 52px 70px;display:flex;flex-direction:column}
  .word{display:flex;align-items:center;gap:14px;font-size:40px;font-weight:700;letter-spacing:-.045em}
  .eye{margin-top:auto;font-family:"IBM Plex Mono";font-size:20px;letter-spacing:.08em;text-transform:uppercase;color:${TERRA.folha}}
  h1{margin-top:14px;font-weight:700;font-size:${size}px;line-height:.95;letter-spacing:-.045em}
  p.t{margin-top:20px;font-size:27px;line-height:1.3;color:#596A54;max-width:640px}
  .r{position:relative;background:${tint};display:grid;place-items:end center;overflow:hidden}
  .r img.ph{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
  .r .cat{position:relative;margin-bottom:-6px}
  .px{position:absolute;width:22px;height:22px;background:${TERRA.broto}}
  </style></head><body><div class="l">
  <div class="word">${markSvg({}, 46)}<span>gato<span style="color:${TERRA.folha}">terra</span></span></div>
  <div class="eye">${esc(eyebrow)}</div>
  <h1>${esc(title)}</h1>
  ${tagline ? `<p class="t">${esc(tagline)}</p>` : ""}
  </div><div class="r">${photo ? `<img class="ph" src="${photo}">` : `<span class="px" style="top:70px;left:60px"></span><span class="px" style="top:120px;left:300px;opacity:.6"></span><span class="px" style="top:40px;left:200px;width:14px;height:14px;opacity:.8"></span>`}
  <div class="cat">${cat}</div></div></body></html>`;
}

async function og(page, name, opts) {
  await page.setViewportSize({ width: 1200, height: 630 });
  await page.setContent(ogHtml(opts), { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  await save(out("public/og", `${name}.png`), await page.screenshot({ type: "png" }));
}

const browser = await launch();
const page = await browser.newPage({ deviceScaleFactor: 1 });

if (!only || only === "icons") {
  await save(out("src/app/icon.svg"), markSvg({}, 64));
  await save(out("public/brand/gatoterra-mark.svg"), markSvg({}, 512));
  await save(out("public/brand/gatoterra-mark.png"), await renderSvg(page, markSvg({}, 512), 512));
  await save(out("public/brand/gatoterra-guardiao.svg"), guardianSvg({}, 512));
  const fav = [];
  for (const size of [16, 32, 48]) fav.push({ size, data: await renderSvg(page, markSvg({}, size), size) });
  await save(out("src/app/favicon.ico"), ico(fav));
  await save(out("src/app/apple-icon.png"), await renderSvg(page, markSvg({ radius: 0 }, 180), 180));
  await save(out("public/icons/icon-192.png"), await renderSvg(page, markSvg({}, 192), 192));
  await save(out("public/icons/icon-512.png"), await renderSvg(page, markSvg({}, 512), 512));
  // Maskable: full-bleed tile; the head shrinks into the 80% safe zone.
  const head = markSvg({ background: false, ink: TERRA.papel }, 64).replace(/^<svg[^>]*>|<\/svg>$/g, "");
  const maskable = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="512" height="512"><rect width="64" height="64" fill="${TERRA.floresta}"/><path d="M0 52 C11 47 18 48.5 25 51 C35 46.5 47 45 64 50 V64 H0Z" fill="${TERRA.brotoDark}"/><path d="M0 56 C12 52 23 53 33 55.5 C43 52.5 54 52.5 64 54.5 V64 H0Z" fill="${TERRA.broto}"/><g transform="translate(9.6 6) scale(.7)">${head}</g></svg>`;
  await save(out("public/icons/maskable-512.png"), await renderSvg(page, maskable, 512));
}

if (!only || only === "og") {
  await og(page, "default", { eyebrow: "Parte do Gatolab · dados abertos", title: "A Terra tem memória.", tagline: "Fogo, florestas, ar e vida no Brasil, com a fonte de cada número.", mood: "happy", photo: b64("public/media/floresta/vale-nevoa.jpg") });
  await og(page, "focos", { eyebrow: "Monitor · INPE ao vivo", title: "Terra em Chamas", tagline: "Focos de calor detectados no Brasil nas últimas horas.", tint: TERRA.floresta2, mood: "looking" });
  await og(page, "meu-territorio", { eyebrow: "Territórios · 5.571 municípios", title: "Meu Território", tagline: "O perfil ambiental do lugar que você chama de casa.", mood: "happy" });
  await og(page, "antes-e-depois", { eyebrow: "Memória · NASA GIBS", title: "O Que Já Foi Verde", tagline: "A mesma paisagem em duas épocas.", photo: b64("public/media/pares/br-163-novo-progresso-depois.jpg") });
  await og(page, "relogio", { eyebrow: "Memória · média histórica", title: "Relógio da Floresta", tagline: "Um campo de futebol de vegetação nativa a cada 23 segundos, na média de 2025.", tint: TERRA.floresta, mood: "quiet" });
  await og(page, "biomas", { eyebrow: "Territórios · IBGE e MapBiomas", title: "Seis biomas. Muitas formas de vida.", mood: "idle" });
  await og(page, "dimensao", { eyebrow: "Territórios · escala", title: "A Dimensão da Perda", tagline: "Quanto é um milhão de hectares? Compare com um lugar que você conhece.", tint: TERRA.musgo });
  await og(page, "especies", { eyebrow: "Vida · GBIF", title: "Habitantes Esquecidos", tagline: "As espécies registradas perto do seu município.", tint: TERRA.brotoDark, mood: "happy" });
  for (const b of BIOMES) await og(page, `bioma-${b.slug}`, { eyebrow: `Bioma · ${b.areaKm2.toLocaleString("pt-BR")} km²`, title: b.name, tagline: b.epithet, tint: b.tint });
}

await browser.close();
