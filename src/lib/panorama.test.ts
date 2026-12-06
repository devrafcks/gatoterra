import { test } from "node:test";
import assert from "node:assert/strict";
import type { Focus } from "./inpe.ts";
import { brtDay, brtHour, buildPanorama, change } from "./panorama.ts";

const H = 3600_000;
const D = 24 * H;
const NOW = Date.UTC(2026, 11, 5, 15, 0, 0); // 12:00 in Brasília
const f = (t: number, extra: Partial<Focus> = {}): Focus => ({
  lat: -10, lon: -50, t, sat: "NOAA-20", municipio: "X", uf: "MT", ibge: 5100102, bioma: "Cerrado", frp: 10, dry: null, ...extra,
});

test("Brasília day and hour", () => {
  assert.equal(brtDay(Date.UTC(2026, 11, 5, 2, 0)), "2026-12-04");
  assert.equal(brtHour(Date.UTC(2026, 11, 5, 2, 0)), 23);
});

test("counts 24 h, the 24 h before and the days", () => {
  const focos = [f(NOW - H), f(NOW - 2 * H, { uf: "PA", bioma: "Amazônia", ibge: 1 }), f(NOW - 30 * H)];
  const p = buildPanorama(focos, { now: NOW, from: NOW - 15 * D, ndays: 3 });
  assert.equal(p.last24, 2);
  assert.equal(p.prev24, 1);
  assert.equal(p.municipios24, 2);
  assert.deepEqual(p.days.map((d) => d.key), ["2026-12-03", "2026-12-04", "2026-12-05"]);
  assert.equal(p.days[2].partial, true);
  assert.equal(p.days.reduce((s, d) => s + (d.n ?? 0), 0), 3);
  assert.equal(p.ufs[0].uf, "MT");
});

test("a missing file is a gap, never zero", () => {
  const p = buildPanorama([f(NOW - H)], { now: NOW, from: NOW - 15 * D, missingDays: ["2026-12-04"], ndays: 3 });
  assert.equal(p.prev24, null);
  assert.equal(p.week, null);
  assert.equal(p.days[1].n, null);
  assert.equal(p.ufs[0].cells[1], null);
});

test("comparisons outside the loaded window are not computed", () => {
  const p = buildPanorama([], { now: NOW, from: NOW - 2 * D, ndays: 2 });
  assert.equal(p.prev24, 0);
  assert.equal(p.week, null);
  assert.equal(change(5, 0), null);
  assert.equal(change(15, 10), 50);
});
