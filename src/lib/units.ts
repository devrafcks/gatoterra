/**
 * Area conversions and the small set of formulas the site uses. Pure
 * functions, tested in units.test.ts. Nothing here rounds before the last step.
 */

export const M2_PER_HA = 10_000;
export const HA_PER_KM2 = 100;
/** Reference pitch adopted by the site: 105 m × 68 m (FIFA recommendation). */
export const PITCH = { length: 105, width: 68 } as const;
export const PITCH_HA = (PITCH.length * PITCH.width) / M2_PER_HA; // 0.714

export const haToKm2 = (ha: number) => ha / HA_PER_KM2;
export const km2ToHa = (km2: number) => km2 * HA_PER_KM2;
export const haToM2 = (ha: number) => ha * M2_PER_HA;

export function pitches(ha: number) {
  return ha / PITCH_HA;
}

/** Side of a square with the given area, in metres. Shapes grow by area, not by side. */
export function squareSideM(ha: number) {
  return Math.sqrt(haToM2(ha));
}

/** Radius of a circle with the given area, in metres. */
export function circleRadiusM(ha: number) {
  return Math.sqrt(haToM2(ha) / Math.PI);
}

/** Relative change in %, or null when the initial value is not positive. */
export function relativeChange(initial: number, final: number): number | null {
  if (!(initial > 0)) return null;
  return (100 * (final - initial)) / initial;
}

/** Share in %, or null when the denominator is missing or zero ("não calculável"). */
export function proportion(part: number, whole: number | null | undefined): number | null {
  if (!whole || whole <= 0) return null;
  return (100 * part) / whole;
}

/** Validates a user-typed area: a finite, non-negative number. */
export function parseArea(input: string): number | null {
  const n = Number(input.replace(/\./g, "").replace(",", "."));
  return Number.isFinite(n) && n >= 0 ? n : null;
}

/** Hectares per second for a total over a real period. */
export function ratePerSecond(areaHa: number, startIso: string, endIso: string) {
  const seconds = (Date.parse(endIso) - Date.parse(startIso)) / 1000;
  if (!(seconds > 0)) throw new Error("Período inválido");
  return areaHa / seconds;
}
