#!/usr/bin/env node
/**
 * Captures the README screenshots from a running site (dev server or the
 * deploy), waiting for live data to land before each shot.
 *
 *   npm run dev            # in another terminal
 *   node scripts/screenshots.mjs http://localhost:3000
 *
 * Writes docs/prints/*.jpg. Uses Microsoft Edge or Chrome via playwright-core.
 */
import { mkdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const base = (process.argv[2] ?? "http://localhost:3000").replace(/\/$/, "");
const out = join(root, "docs/prints");

/** [file, path, text that means the data has loaded, scroll target selector] */
const SHOTS = [
  ["inicio", "/", null, null],
  ["panorama-do-fogo", "/monitor/panorama/", "Focos por dia", "[aria-label='Satélites']"],
  ["alertas-deter", "/monitor/alertas/", "Por classe", "[aria-label='Bioma']"],
  ["memoria-da-terra", "/memoria/cobertura/", "O bioma inteiro", "[aria-pressed]"],
  ["historico-do-fogo", "/monitor/historico-fogo/", "Focos por ano", "[aria-pressed]"],
  ["agua", "/territorios/agua/?ibge=1302603", "dia a dia", "main h2"],
  ["florestas-fragmentadas", "/vida/fragmentacao/?ibge=1505031", "No maior fragmento", "main h2"],
  ["arquivo-de-cicatrizes", "/memoria/arquivo/pantanal-2020/", "Ficha do caso", "h1"],
];

async function launch() {
  for (const channel of ["msedge", "chrome"]) {
    try {
      return await chromium.launch({ channel });
    } catch {
      /* next */
    }
  }
  throw new Error("Instale o Microsoft Edge ou o Google Chrome.");
}

await mkdir(out, { recursive: true });
const browser = await launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, reducedMotion: "reduce" });
for (const [file, path, ready, target] of SHOTS) {
  await page.goto(`${base}${path}`, { waitUntil: "networkidle", timeout: 90_000 }).catch(() => {});
  if (ready) await page.getByText(ready, { exact: false }).first().waitFor({ timeout: 90_000 }).catch(() => console.log("sem dado a tempo:", file));
  if (target) {
    await page.locator(target).first().evaluate((el) => {
      const y = el.getBoundingClientRect().top + window.scrollY - 96;
      window.scrollTo(0, Math.max(0, y));
    });
  }
  // Keep the dev-server badge and the accessibility widget out of the prints.
  await page.addStyleTag({ content: "nextjs-portal,seeb-widget,#a11y-reading-guide{display:none!important}" }).catch(() => {});
  await page.waitForTimeout(2500);
  await page.screenshot({ path: join(out, `${file}.jpg`), type: "jpeg", quality: 82 });
  console.log("wrote", `docs/prints/${file}.jpg`);
}
await browser.close();
