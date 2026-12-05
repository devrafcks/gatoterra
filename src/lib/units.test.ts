import { test } from "node:test";
import assert from "node:assert/strict";
import { circleRadiusM, haToKm2, km2ToHa, parseArea, pitches, PITCH_HA, proportion, ratePerSecond, relativeChange, squareSideM } from "./units.ts";

test("1 km² = 100 ha and back", () => {
  assert.equal(km2ToHa(1), 100);
  assert.equal(haToKm2(100), 1);
  assert.equal(haToKm2(984_794), 9_847.94);
});

test("reference pitch is 0.714 ha", () => {
  assert.equal(PITCH_HA, 0.714);
  assert.ok(Math.abs(pitches(0.714) - 1) < 1e-12);
});

test("shapes grow by area, not side", () => {
  assert.equal(squareSideM(1), 100);
  assert.ok(Math.abs(squareSideM(4) - 200) < 1e-9);
  assert.ok(Math.abs(Math.PI * circleRadiusM(10) ** 2 - 100_000) < 1e-6);
});

test("relative change needs a positive start", () => {
  assert.equal(relativeChange(100, 80), -20);
  assert.equal(relativeChange(0, 10), null);
  assert.equal(relativeChange(-5, 10), null);
});

test("proportion is not computable without a denominator", () => {
  assert.equal(proportion(1, 4), 25);
  assert.equal(proportion(1, 0), null);
  assert.equal(proportion(1, null), null);
});

test("parseArea accepts pt-BR numbers and rejects negatives", () => {
  assert.equal(parseArea("1.234,5"), 1234.5);
  assert.equal(parseArea("-3"), null);
  assert.equal(parseArea("abc"), null);
});

test("rate uses the real duration (2024 is a leap year)", () => {
  const leap = ratePerSecond(366 * 86_400, "2024-01-01T00:00:00Z", "2025-01-01T00:00:00Z");
  assert.equal(leap, 1);
  const fictitious = ratePerSecond(365, "2025-01-01T00:00:00Z", "2026-01-01T00:00:00Z") * 86_400;
  assert.ok(Math.abs(fictitious - 1) < 1e-12, "365 ha in 365 days is 1 ha/day");
  assert.throws(() => ratePerSecond(1, "2025-01-02T00:00:00Z", "2025-01-01T00:00:00Z"));
});
