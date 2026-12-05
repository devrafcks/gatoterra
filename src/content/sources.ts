/**
 * The source catalogue. Every number on the site points at one of these ids,
 * so a reader can always reach the original. Numbers in [] match the
 * references of the product guide.
 */

export interface Source {
  id: string;
  ref?: number;
  institution: string;
  product: string;
  url: string;
  license: string;
  coverage: string;
  /** How the site uses it. */
  use: string;
  /** "ao vivo" sources are queried from your browser; "curado" ones are reviewed by hand. */
  mode: "ao vivo" | "curado" | "build";
  limits: string;
}

export const SOURCES: Source[] = [
  {
    id: "inpe-queimadas",
    ref: 1,
    institution: "INPE",
    product: "Programa Queimadas · focos de calor (CSV diário)",
    url: "https://terrabrasilis.dpi.inpe.br/queimadas/portal/",
    license: "Dados abertos do Governo Federal",
    coverage: "Brasil, atualização várias vezes ao dia",
    use: "Terra em Chamas, painéis de biomas e Meu Território consultam os arquivos diários direto do servidor do INPE.",
    mode: "ao vivo",
    limits: "Foco é um pixel quente detectado por satélite, não um incêndio individual nem área queimada. Nuvens e horário da passagem limitam a detecção.",
  },
  {
    id: "nasa-firms",
    ref: 2,
    institution: "NASA",
    product: "FIRMS · Fire Information for Resource Management System",
    url: "https://firms.modaps.eosdis.nasa.gov/",
    license: "Uso livre com atribuição",
    coverage: "Global",
    use: "Referência metodológica. Não é somado aos focos do INPE.",
    mode: "curado",
    limits: "Exige chave de acesso; não é consultado pelo site.",
  },
  {
    id: "inpe-prodes",
    ref: 3,
    institution: "INPE",
    product: "TerraBrasilis · PRODES e DETER",
    url: "https://terrabrasilis.dpi.inpe.br/",
    license: "CC BY-SA 4.0",
    coverage: "Amazônia Legal desde 1988; demais biomas em séries próprias",
    use: "Taxa anual de desmatamento da Amazônia Legal no Relógio da Floresta e nos indicadores.",
    mode: "curado",
    limits: "A taxa é anual (agosto a julho). Estimativas preliminares são revisadas quando a taxa é consolidada.",
  },
  {
    id: "mapbiomas-alerta",
    ref: 4,
    institution: "MapBiomas",
    product: "MapBiomas Alerta · Relatório Anual do Desmatamento (RAD)",
    url: "https://alerta.mapbiomas.org/relatorio/",
    license: "CC BY 4.0",
    coverage: "Brasil, todos os biomas, desde 2019",
    use: "Perda de vegetação nativa por ano e por bioma.",
    mode: "curado",
    limits: "Alertas validados por método próprio; não equivalem à taxa PRODES. No Pampa, os sistemas detectam supressão florestal e não campestre.",
  },
  {
    id: "mapbiomas-fogo",
    ref: 5,
    institution: "MapBiomas",
    product: "MapBiomas Fogo · área queimada anual e mensal",
    url: "https://plataforma.brasil.mapbiomas.org/fogo",
    license: "CC BY 4.0",
    coverage: "Brasil, 1985 em diante",
    use: "Área queimada por ano no país e nos biomas.",
    mode: "curado",
    limits: "A soma de anos recontaria áreas que queimaram mais de uma vez. Ocorrência de fogo não demonstra causa.",
  },
  {
    id: "nasa-gibs",
    ref: 6,
    institution: "NASA",
    product: "GIBS · imagens MODIS (Terra) corrigidas",
    url: "https://www.earthdata.nasa.gov/engage/open-data-services-software/earthdata-developer-portal/gibs-api",
    license: "Domínio público (NASA)",
    coverage: "Global, diária desde 2000, 250 m",
    use: "Pares de imagens de O Que Já Foi Verde.",
    mode: "curado",
    limits: "Resolução de 250 m: mostra padrões de paisagem, não talhões individuais. Névoa, fumaça e estação mudam as cores.",
  },
  {
    id: "mapbiomas-cobertura",
    ref: 7,
    institution: "MapBiomas",
    product: "Coleção 10 · cobertura e uso da terra (1985–2024)",
    url: "https://brasil.mapbiomas.org/",
    license: "CC BY 4.0",
    coverage: "Brasil, 30 m, anual",
    use: "Cobertura nativa por bioma e links para a plataforma.",
    mode: "curado",
    limits: "Perda líquida de cobertura não é desmatamento bruto. Classes mudam entre coleções.",
  },
  {
    id: "ibge-malhas",
    ref: 8,
    institution: "IBGE",
    product: "Malhas territoriais, localidades e biomas",
    url: "https://www.ibge.gov.br/geociencias/informacoes-ambientais/vegetacao/15842-biomas.html",
    license: "Dados abertos do Governo Federal",
    coverage: "Brasil",
    use: "Índice de municípios, limites, áreas oficiais e áreas dos biomas (revisão de 2025).",
    mode: "build",
    limits: "Limites municipais mudam ao longo do tempo; as áreas dos biomas foram revisadas em 2025.",
  },
  {
    id: "terrabrasilis-biomas",
    institution: "INPE / IBGE",
    product: "Limites dos biomas (IBGE 2019) via TerraBrasilis",
    url: "https://terrabrasilis.dpi.inpe.br/geonetwork/",
    license: "CC BY-SA 4.0",
    coverage: "Brasil",
    use: "Desenho dos biomas nos mapas, simplificado para a escala nacional.",
    mode: "build",
    limits: "Geometria simplificada para ilustração; não serve para medir áreas.",
  },
  {
    id: "open-meteo",
    ref: 11,
    institution: "Open-Meteo",
    product: "Qualidade do ar (CAMS) e meteorologia",
    url: "https://open-meteo.com/en/docs/air-quality-api",
    license: "CC BY 4.0",
    coverage: "Global, modelo",
    use: "Material particulado (PM2,5 e PM10) e vento em Para Onde Vai a Fumaça.",
    mode: "ao vivo",
    limits: "Valores de modelo, não de estação. PM2,5 não identifica a origem das partículas.",
  },
  {
    id: "gbif",
    ref: 12,
    institution: "GBIF",
    product: "Occurrence API",
    url: "https://www.gbif.org/developer/occurrence",
    license: "CC0, CC BY e CC BY-NC conforme o registro",
    coverage: "Global",
    use: "Espécies mais registradas perto de um município, em Habitantes Esquecidos.",
    mode: "ao vivo",
    limits: "Registros têm viés de amostragem. Ausência não indica extinção; presença não confirma população atual.",
  },
  {
    id: "icmbio-salve",
    ref: 10,
    institution: "ICMBio",
    product: "SALVE · avaliação do risco de extinção",
    url: "https://salve.icmbio.gov.br/",
    license: "Consulte o portal",
    coverage: "Fauna brasileira",
    use: "Referência para o estado de conservação no Brasil.",
    mode: "curado",
    limits: "Sem API aberta documentada; não é consultado automaticamente.",
  },
];

export function source(id: string) {
  const s = SOURCES.find((x) => x.id === id);
  if (!s) throw new Error(`Unknown source ${id}`);
  return s;
}
