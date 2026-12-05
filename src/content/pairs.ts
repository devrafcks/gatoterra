/**
 * O Que Já Foi Verde: curated before/after pairs. Each pair is one bounding
 * box seen by the same sensor (MODIS on Terra, 250 m) on two dates in the same
 * season, so framing, scale and season match. Images are NASA GIBS snapshots
 * (public domain), downloaded by scripts/fetch-media.mjs and committed.
 *
 * Colour differences can also come from season, haze, smoke or processing.
 * The pairs illustrate a change documented by MapBiomas and INPE; they are not
 * a measurement of it.
 */

export type PairLayer = "true-color" | "bands-721";

export interface LandscapePair {
  slug: string;
  title: string;
  place: string;
  biome: "amazonia" | "cerrado" | "pantanal" | "transicao";
  biomeLabel: string;
  /** [west, south, east, north] in degrees (WGS84). */
  bbox: [number, number, number, number];
  layer: PairLayer;
  before: string;
  after: string;
  summary: string;
  /** What changed, in documentary voice. */
  reading: string;
  /** Where the change is documented. */
  evidence: { label: string; url: string };
}

export const PAIRS: LandscapePair[] = [
  {
    slug: "br-163-novo-progresso",
    title: "Ao longo da BR-163",
    place: "Novo Progresso, Pará",
    biome: "amazonia",
    biomeLabel: "Amazônia",
    bbox: [-56.0, -7.6, -54.6, -6.55],
    layer: "true-color",
    before: "2001-08-03",
    after: "2025-08-06",
    summary: "Em 2001, a estrada era uma linha fina com clareiras nas margens. Em 2025, os campos ocupam boa parte do quadro.",
    reading:
      "As áreas em marrom-claro são pastagens e solo exposto; o verde-escuro contínuo é floresta. O padrão em espinha de peixe nasce das estradas vicinais que partem da rodovia.",
    evidence: { label: "INPE · PRODES, série anual por município", url: "https://terrabrasilis.dpi.inpe.br/app/dashboard/deforestation/biomes/legal_amazon/rates" },
  },
  {
    slug: "ponta-do-abuna",
    title: "Ponta do Abunã",
    place: "BR-364, entre Rondônia, Acre e Amazonas",
    biome: "amazonia",
    biomeLabel: "Amazônia",
    bbox: [-66.8, -10.0, -65.4, -8.95],
    layer: "true-color",
    before: "2001-08-12",
    after: "2025-08-15",
    summary: "A faixa aberta ao longo da rodovia avançou para o norte, em direção à floresta contínua.",
    reading:
      "Em 2001, a imagem tem névoa de fumaça típica da estação seca. Mesmo assim, a mancha agrícola de 2025 é bem maior e alcança áreas que eram floresta fechada.",
    evidence: { label: "MapBiomas · Cobertura e uso da terra", url: "https://plataforma.brasil.mapbiomas.org/" },
  },
  {
    slug: "querencia",
    title: "Onde a floresta encontra o cerrado",
    place: "Querência, Mato Grosso",
    biome: "transicao",
    biomeLabel: "Transição Amazônia–Cerrado",
    bbox: [-53.0, -12.8, -51.6, -11.75],
    layer: "true-color",
    before: "2001-08-12",
    after: "2025-08-06",
    summary: "Os talhões retangulares de lavoura se multiplicaram entre os rios. Restam corredores de mata nas margens.",
    reading:
      "Os blocos geométricos são lavouras após a colheita; as faixas verdes que serpenteiam são matas ciliares. A fronteira entre os dois biomas é uma das regiões mais transformadas do país.",
    evidence: { label: "MapBiomas · Cobertura e uso da terra", url: "https://plataforma.brasil.mapbiomas.org/" },
  },
  {
    slug: "oeste-baiano",
    title: "O cerrado do oeste baiano",
    place: "Luís Eduardo Magalhães e arredores, Bahia",
    biome: "cerrado",
    biomeLabel: "Cerrado",
    bbox: [-46.4, -12.4, -45.0, -11.35],
    layer: "true-color",
    before: "2001-08-19",
    after: "2025-08-22",
    summary: "A agricultura já estava presente em 2001. Em 2025, ela ocupa quase todo o planalto, e o cerrado nativo recua para os vales.",
    reading:
      "No Cerrado, vegetação nativa também é campo e savana: nem tudo que não é floresta foi desmatado. A mudança aparece na geometria: talhões regulares tomam o lugar do mosaico irregular.",
    evidence: { label: "MapBiomas Alerta · RAD2025", url: "https://alerta.mapbiomas.org/relatorio/" },
  },
  {
    slug: "pantanal-2020",
    title: "O ano em que o Pantanal queimou",
    place: "Pantanal norte, entre Poconé e Barão de Melgaço, Mato Grosso",
    biome: "pantanal",
    biomeLabel: "Pantanal",
    bbox: [-57.4, -17.6, -55.8, -16.4],
    layer: "bands-721",
    before: "2019-09-27",
    after: "2020-10-08",
    summary: "Mesma estação, um ano de diferença. Em 2020, as cicatrizes do fogo cobrem grande parte da planície.",
    reading:
      "Esta é uma composição em falsa cor (bandas 7-2-1), que atravessa melhor a fumaça: vegetação aparece em verde e áreas queimadas em marrom-avermelhado. Cicatriz de fogo não é perda permanente: parte da vegetação rebrota.",
    evidence: { label: "MapBiomas Fogo · área queimada anual", url: "https://plataforma.brasil.mapbiomas.org/fogo" },
  },
];

export const LAYER_LABEL: Record<PairLayer, string> = {
  "true-color": "Cor natural",
  "bands-721": "Falsa cor 7-2-1",
};

export const GIBS_LAYER: Record<PairLayer, string> = {
  "true-color": "MODIS_Terra_CorrectedReflectance_TrueColor",
  "bands-721": "MODIS_Terra_CorrectedReflectance_Bands721",
};

export function pairImage(slug: string, which: "before" | "after") {
  return `/media/pares/${slug}-${which === "before" ? "antes" : "depois"}.jpg`;
}
