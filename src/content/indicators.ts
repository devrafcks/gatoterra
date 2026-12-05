/**
 * Consolidated indicators, reviewed by hand. Every value carries its source,
 * period, unit and publication date. Estimates are labelled as estimates.
 * Reviewed on 2026-12-05.
 */

export type Quality = "observed" | "estimated" | "missing" | "stale";

export interface Indicator {
  id: string;
  label: string;
  value: number;
  unit: "ha" | "km2";
  period: string;
  sourceId: string;
  publishedAt: string;
  quality: Quality;
  note: string;
  url: string;
}

export const INDICATORS = {
  radBrasil2025: {
    id: "rad-brasil-2025",
    label: "Vegetação nativa desmatada no Brasil",
    value: 984_794,
    unit: "ha",
    period: "2025 (jan–dez)",
    sourceId: "mapbiomas-alerta",
    publishedAt: "2026-05-27",
    quality: "observed",
    note: "Queda de 20,6% em relação a 2024; abaixo de 1 milhão de hectares pela primeira vez desde 2019.",
    url: "https://alerta.mapbiomas.org/relatorio/",
  },
  fogoBrasil2025: {
    id: "fogo-brasil-2025",
    label: "Área queimada no Brasil",
    value: 12_700_000,
    unit: "ha",
    period: "2025 (jan–dez)",
    sourceId: "mapbiomas-fogo",
    publishedAt: "2026-07-17",
    quality: "observed",
    note: "31% abaixo da média histórica de 18,4 milhões de hectares por ano. Em 2024, foram 30,8 milhões.",
    url: "https://brasil.mapbiomas.org/wp-content/uploads/sites/4/2026/07/RAF2025_17.07.26_v2.pdf",
  },
  prodes2026: {
    id: "prodes-amazonia-2026",
    label: "Desmatamento na Amazônia Legal (PRODES)",
    value: 3_335,
    unit: "km2",
    period: "ago/2025 – jul/2026",
    sourceId: "inpe-prodes",
    publishedAt: "2026-10-16",
    quality: "estimated",
    note: "Estimativa preliminar, a menor da série iniciada em 1988. A taxa consolidada sai depois e pode mudar.",
    url: "https://www.gov.br/mma/pt-br/noticias-defeso-eleitoral/apresentacao-coletiva-prodes-2026_inpe.pdf/",
  },
} satisfies Record<string, Indicator>;

/** For the forest clock: consolidated or estimated totals with their real duration. */
export interface ClockRate {
  id: string;
  label: string;
  short: string;
  areaHa: number;
  /** Inclusive start and exclusive end (UTC), to count real seconds. */
  start: string;
  end: string;
  sourceId: string;
  quality: Quality;
  citation: string;
  url: string;
}

export const CLOCK_RATES: ClockRate[] = [
  {
    id: "rad-brasil-2025",
    label: "Brasil, todos os biomas · 2025",
    short: "Brasil 2025",
    areaHa: 984_794,
    start: "2025-01-01T00:00:00Z",
    end: "2026-01-01T00:00:00Z",
    sourceId: "mapbiomas-alerta",
    quality: "observed",
    citation: "MapBiomas Alerta, RAD2025 (publicado em 27/05/2026)",
    url: "https://alerta.mapbiomas.org/relatorio/",
  },
  {
    id: "rad-cerrado-2025",
    label: "Cerrado · 2025",
    short: "Cerrado 2025",
    areaHa: 540_614,
    start: "2025-01-01T00:00:00Z",
    end: "2026-01-01T00:00:00Z",
    sourceId: "mapbiomas-alerta",
    quality: "observed",
    citation: "MapBiomas Alerta, RAD2025",
    url: "https://alerta.mapbiomas.org/relatorio/",
  },
  {
    id: "rad-amazonia-2025",
    label: "Amazônia (bioma) · 2025",
    short: "Amazônia 2025",
    areaHa: 289_478,
    start: "2025-01-01T00:00:00Z",
    end: "2026-01-01T00:00:00Z",
    sourceId: "mapbiomas-alerta",
    quality: "observed",
    citation: "MapBiomas Alerta, RAD2025",
    url: "https://alerta.mapbiomas.org/relatorio/",
  },
  {
    id: "prodes-2026",
    label: "Amazônia Legal, PRODES · ago/2025–jul/2026",
    short: "PRODES 2026",
    areaHa: 333_500,
    start: "2025-08-01T00:00:00Z",
    end: "2026-08-01T00:00:00Z",
    sourceId: "inpe-prodes",
    quality: "estimated",
    citation: "INPE, estimativa PRODES 2026 (16/10/2026)",
    url: "https://www.gov.br/mma/pt-br/noticias-defeso-eleitoral/apresentacao-coletiva-prodes-2026_inpe.pdf/",
  },
];
