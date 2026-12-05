/**
 * The six biomes. Areas come from IBGE's 2025 revision of biome limits; the
 * map drawing uses the 2019 limits (TerraBrasilis), simplified, so it is an
 * illustration only. Only reviewed figures appear; where a figure was not
 * verified for a biome, the page says so and links to the source.
 */

export type BiomeSlug = "amazonia" | "cerrado" | "caatinga" | "mata-atlantica" | "pantanal" | "pampa";

export interface BiomeFact {
  label: string;
  value: string;
  detail: string;
  sourceId: string;
  url: string;
  tone?: "loss" | "fire" | "water" | "neutral";
}

export interface Biome {
  slug: BiomeSlug;
  name: string;
  /** Name as it appears in INPE's CSV "bioma" column. */
  inpeName: string;
  areaKm2: number;
  epithet: string;
  summary: string;
  landscape: string[];
  /** Ecological role of fire, written with care. */
  fire: string;
  care: string;
  facts: BiomeFact[];
  factsheet: string;
  /** Primary and secondary colour for the biome's band. */
  tint: string;
}

const IBGE_URL = "https://www.ibge.gov.br/geociencias/informacoes-ambientais/vegetacao/15842-biomas.html";
const RAD_URL = "https://alerta.mapbiomas.org/relatorio/";
const RAF_URL = "https://brasil.mapbiomas.org/wp-content/uploads/sites/4/2026/07/RAF2025_17.07.26_v2.pdf";

export const BIOMES: Biome[] = [
  {
    slug: "amazonia",
    name: "Amazônia",
    inpeName: "Amazônia",
    areaKm2: 4_215_433,
    epithet: "A floresta que faz chover",
    summary:
      "A maior floresta tropical do planeta cobre quase metade do território brasileiro. Além da mata de terra firme, reúne várzeas, igapós, campinaranas e savanas amazônicas.",
    landscape: ["Floresta de terra firme", "Várzeas e igapós", "Campinaranas", "Savanas amazônicas"],
    fire: "A floresta úmida não evoluiu com o fogo: quando queima, a mata fica mais seca e vulnerável a novos incêndios.",
    care: "Amazônia Legal é um recorte administrativo de nove estados, maior que o bioma. O PRODES mede a Amazônia Legal; o MapBiomas, o bioma.",
    facts: [
      { label: "Vegetação nativa", value: "81,9%", detail: "do bioma em 2024", sourceId: "mapbiomas-cobertura", url: "https://brasil.mapbiomas.org/wp-content/uploads/sites/4/2025/09/Factsheet-Amazonia_C10_15.09.pdf" },
      { label: "Desmatamento em 2025", value: "289.478 ha", detail: "queda de 23,5% sobre 2024", sourceId: "mapbiomas-alerta", url: RAD_URL, tone: "loss" },
      { label: "Área queimada em 2025", value: "3,1 milhões ha", detail: "a menor da série de 41 anos; em 2024, 15,8 milhões", sourceId: "mapbiomas-fogo", url: RAF_URL, tone: "fire" },
    ],
    factsheet: "https://brasil.mapbiomas.org/wp-content/uploads/sites/4/2025/09/Factsheet-Amazonia_C10_15.09.pdf",
    tint: "#2f5a37",
  },
  {
    slug: "cerrado",
    name: "Cerrado",
    inpeName: "Cerrado",
    areaKm2: 2_004_423,
    epithet: "A savana das nascentes",
    summary:
      "A savana mais biodiversa do mundo ocupa o Brasil central. Campos, savanas e matas se alternam, e as raízes profundas guardam a água que alimenta grandes bacias do país.",
    landscape: ["Campo limpo e sujo", "Cerrado típico", "Cerradão", "Veredas e matas de galeria"],
    fire: "Muitas plantas do Cerrado convivem com o fogo natural. O problema é o fogo fora de época, frequente demais ou usado para abrir áreas.",
    care: "Nem tudo que não é floresta foi desmatado: campos e savanas também são vegetação nativa.",
    facts: [
      { label: "Vegetação nativa", value: "51,2%", detail: "do bioma em 2024", sourceId: "mapbiomas-cobertura", url: "https://brasil.mapbiomas.org/wp-content/uploads/sites/4/2025/11/Factsheet-Cerrado_C10_07.11.pdf" },
      { label: "Desmatamento em 2025", value: "540.614 ha", detail: "54,9% de todo o desmatamento do país", sourceId: "mapbiomas-alerta", url: RAD_URL, tone: "loss" },
    ],
    factsheet: "https://brasil.mapbiomas.org/wp-content/uploads/sites/4/2025/11/Factsheet-Cerrado_C10_07.11.pdf",
    tint: "#7a6a2e",
  },
  {
    slug: "caatinga",
    name: "Caatinga",
    inpeName: "Caatinga",
    areaKm2: 862_640,
    epithet: "A floresta branca do semiárido",
    summary:
      "O único bioma exclusivamente brasileiro. Na seca, as árvores perdem as folhas e a paisagem fica clara; com as primeiras chuvas, tudo verdeja em poucos dias.",
    landscape: ["Caatinga arbórea", "Caatinga arbustiva", "Brejos de altitude", "Afloramentos rochosos"],
    fire: "O fogo não faz parte do ciclo natural da maior parte da Caatinga; ele aparece ligado ao manejo e à abertura de áreas.",
    care: "Na estação seca, imagens de satélite podem confundir vegetação sem folhas com área desmatada.",
    facts: [
      { label: "Área queimada em 2025", value: "505 mil ha", detail: "o único bioma acima da média histórica no ano", sourceId: "mapbiomas-fogo", url: RAF_URL, tone: "fire" },
    ],
    factsheet: "https://brasil.mapbiomas.org/wp-content/uploads/sites/4/2025/09/Factsheet-Caatinga_C10_18.09_v2.pdf",
    tint: "#8a6a45",
  },
  {
    slug: "mata-atlantica",
    name: "Mata Atlântica",
    inpeName: "Mata Atlântica",
    areaKm2: 1_086_977,
    epithet: "A floresta onde a maioria mora",
    summary:
      "Estende-se pela costa e pelo interior do Sul e do Sudeste. É onde vive a maior parte da população brasileira e uma das florestas com mais espécies que só existem ali.",
    landscape: ["Floresta ombrófila", "Floresta com araucárias", "Restingas", "Manguezais"],
    fire: "Floresta úmida, pouco adaptada ao fogo. Os maiores riscos estão nas bordas de fragmentos e nas áreas de campo de altitude.",
    care: "Muito do que resta está em fragmentos pequenos: quanto sobra importa tanto quanto a forma como está conectado.",
    facts: [],
    factsheet: "https://brasil.mapbiomas.org/wp-content/uploads/sites/4/2025/10/Factsheet-Mata_Atlantica_C10_21.10.pdf",
    tint: "#3d6b4f",
  },
  {
    slug: "pantanal",
    name: "Pantanal",
    inpeName: "Pantanal",
    areaKm2: 150_961,
    epithet: "O ritmo das cheias",
    summary:
      "A maior planície alagável contínua do planeta pulsa entre cheia e seca. É o menor bioma brasileiro em área e um dos que mais concentram fauna visível.",
    landscape: ["Campos inundáveis", "Cordilheiras e capões", "Baías e corixos", "Matas ciliares"],
    fire: "Em anos de seca extrema, o fogo atravessa áreas que deveriam estar alagadas. Foi o que aconteceu em 2020 e 2024.",
    care: "Água e fogo andam juntos: a extensão das cheias muda de ano para ano e altera o risco de incêndio.",
    facts: [
      { label: "Vegetação nativa", value: "84,8%", detail: "do bioma em 2024", sourceId: "mapbiomas-cobertura", url: "https://brasil.mapbiomas.org/wp-content/uploads/sites/4/2025/11/Facsheet_Pantanal_Colecao_10_11.11-1.pdf" },
      { label: "Desmatamento em 2025", value: "12.260 ha", detail: "queda de 48,4%, a maior entre os biomas", sourceId: "mapbiomas-alerta", url: RAD_URL, tone: "loss" },
    ],
    factsheet: "https://brasil.mapbiomas.org/wp-content/uploads/sites/4/2025/11/Facsheet_Pantanal_Colecao_10_11.11-1.pdf",
    tint: "#2f6382",
  },
  {
    slug: "pampa",
    name: "Pampa",
    inpeName: "Pampa",
    areaKm2: 193_947,
    epithet: "Os campos do Sul",
    summary:
      "No Brasil, existe só no Rio Grande do Sul. É feito sobretudo de campos nativos, uma vegetação antiga, rica em gramíneas e flores, que convive com a pecuária há séculos.",
    landscape: ["Campos nativos", "Matas de galeria", "Banhados", "Butiazais"],
    fire: "Os campos evoluíram com pastejo e fogo ocasional; a ameaça maior é a conversão em lavoura e silvicultura.",
    care: "Os sistemas de alerta de desmatamento detectam a supressão de florestas, não de campos: no Pampa, a perda tende a ser subestimada.",
    facts: [],
    factsheet: "https://brasil.mapbiomas.org/wp-content/uploads/sites/4/2025/10/Factsheet-Pampa_C10_10.10.pdf",
    tint: "#6f7d3a",
  },
];

export const BRAZIL_BIOME_AREA_KM2 = BIOMES.reduce((sum, b) => sum + b.areaKm2, 0);

export const BIOME_AREA_SOURCE = { sourceId: "ibge-malhas", url: IBGE_URL, label: "IBGE, revisão dos limites dos biomas (2025)" };

export function biomeBySlug(slug: string) {
  return BIOMES.find((b) => b.slug === slug);
}
