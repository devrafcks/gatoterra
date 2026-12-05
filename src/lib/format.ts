const nf = new Intl.NumberFormat("pt-BR");
const nf1 = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 });
const nf2 = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 2 });

export const fmt = (n: number) => nf.format(Math.round(n));
export const fmt1 = (n: number) => nf1.format(n);
export const fmt2 = (n: number) => nf2.format(n);

/** "12,7 milhões", "984,8 mil" — for prose, never for tables. */
export function fmtCompact(n: number) {
  const abs = Math.abs(n);
  if (abs >= 1e6) return `${nf1.format(n / 1e6)} ${abs >= 2e6 ? "milhões" : "milhão"}`;
  if (abs >= 1e4) return `${nf1.format(n / 1e3)} mil`;
  return nf.format(Math.round(n));
}

export function fmtPct(n: number | null, digits = 1) {
  if (n === null) return "não calculável";
  return `${new Intl.NumberFormat("pt-BR", { maximumFractionDigits: digits }).format(n)}%`;
}

const dateFmt = new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" });
const dateTimeFmt = new Intl.DateTimeFormat("pt-BR", {
  day: "2-digit",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "America/Sao_Paulo",
});
const utcTimeFmt = new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit", timeZone: "UTC" });

/** A calendar date (YYYY-MM-DD) as "06 de ago. de 2025". */
export function fmtDate(iso: string) {
  return dateFmt.format(new Date(iso.length === 10 ? `${iso}T00:00:00Z` : iso));
}
/** An instant in Brasília time. */
export function fmtDateTimeBr(date: Date) {
  return `${dateTimeFmt.format(date)} (Brasília)`;
}
export function fmtUtc(date: Date) {
  return `${utcTimeFmt.format(date)} UTC`;
}

export const fold = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
