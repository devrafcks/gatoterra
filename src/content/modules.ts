/**
 * The five domains and their experiences. A module is "pronto" only when it
 * has source, period, method, error state and an accessible alternative (the
 * launch gate of the product guide). Every module listed today meets it; a
 * module marked "em preparação" would be listed without a link.
 */

export type DomainSlug = "monitor" | "memoria" | "territorios" | "vida" | "ciencia";

export interface Domain {
  slug: DomainSlug;
  name: string;
  question: string;
  description: string;
}

export interface Module {
  slug: string;
  domain: DomainSlug;
  title: string;
  tagline: string;
  /** Microcopy from the guide. */
  line: string;
  href: string;
  status: "pronto" | "em preparação";
  keywords: string[];
}

export const DOMAINS: Domain[] = [
  {
    slug: "monitor",
    name: "Monitor",
    question: "O que os satélites estão vendo agora?",
    description: "Detecções térmicas recentes e o ar que respiramos, com horário, sensor e fonte.",
  },
  {
    slug: "memoria",
    name: "Memória",
    question: "O que a paisagem guarda?",
    description: "Uma mesma paisagem em duas épocas e o ritmo histórico da perda.",
  },
  {
    slug: "territorios",
    name: "Territórios",
    question: "Onde isso acontece?",
    description: "Os seis biomas, o seu município e o tamanho real das mudanças.",
  },
  {
    slug: "vida",
    name: "Vida",
    question: "Quem vive nessas paisagens?",
    description: "Espécies registradas, regeneração e fragmentos de vegetação.",
  },
  {
    slug: "ciencia",
    name: "Ciência",
    question: "Como sabemos o que sabemos?",
    description: "Metodologia, fontes, glossário e os limites de cada dado.",
  },
];

export const MODULES: Module[] = [
  {
    slug: "focos",
    domain: "monitor",
    title: "Terra em Chamas",
    tagline: "Focos de calor detectados no Brasil nas últimas horas.",
    line: "O fogo deixa sinais que podem ser observados do espaço.",
    href: "/monitor/focos/",
    status: "pronto",
    keywords: ["queimadas", "fogo", "incendio", "inpe", "focos de calor"],
  },
  {
    slug: "atmosfera",
    domain: "monitor",
    title: "Para Onde Vai a Fumaça?",
    tagline: "Partículas no ar e vento em qualquer município, agora.",
    line: "A atmosfera conecta lugares.",
    href: "/monitor/atmosfera/",
    status: "pronto",
    keywords: ["fumaça", "pm2.5", "qualidade do ar", "vento", "particulas"],
  },
  {
    slug: "panorama",
    domain: "monitor",
    title: "Panorama do Fogo",
    tagline: "Duas semanas de focos em um painel: dias, estados, biomas e horários.",
    line: "Cada número com a sua fonte, e lacuna nunca vira zero.",
    href: "/monitor/panorama/",
    status: "pronto",
    keywords: ["painel", "dashboard", "queimadas", "estatisticas", "focos por estado"],
  },
  {
    slug: "alertas",
    domain: "monitor",
    title: "Alertas de desmatamento",
    tagline: "Alertas DETER recentes na Amazônia e no Cerrado, sem confundir alerta com taxa anual.",
    line: "Evidências para investigar, não veredictos.",
    href: "/monitor/alertas/",
    status: "pronto",
    keywords: ["deter", "alertas"],
  },
  {
    slug: "historico-fogo",
    domain: "monitor",
    title: "Histórico do fogo",
    tagline: "Focos do satélite de referência, ano a ano, desde 2003.",
    line: "O fogo passa. Suas marcas permanecem na paisagem.",
    href: "/monitor/historico-fogo/",
    status: "pronto",
    keywords: ["area queimada", "cicatrizes"],
  },
  {
    slug: "antes-e-depois",
    domain: "memoria",
    title: "O Que Já Foi Verde",
    tagline: "Uma paisagem, duas épocas, vistas do espaço.",
    line: "Deslize para ler a memória da Terra.",
    href: "/memoria/antes-e-depois/",
    status: "pronto",
    keywords: ["antes e depois", "satelite", "comparar", "imagens"],
  },
  {
    slug: "relogio",
    domain: "memoria",
    title: "Relógio da Floresta",
    tagline: "Uma média histórica, transformada em tempo que passa.",
    line: "Uma média histórica, não um acontecimento neste segundo.",
    href: "/memoria/relogio/",
    status: "pronto",
    keywords: ["taxa", "prodes", "desmatamento por dia", "simulação"],
  },
  {
    slug: "cobertura",
    domain: "memoria",
    title: "Memória da Terra",
    tagline: "O desmatamento mapeado pelo PRODES em cada bioma, ano a ano.",
    line: "O tempo não apaga todas as marcas.",
    href: "/memoria/cobertura/",
    status: "pronto",
    keywords: ["mapbiomas", "cobertura"],
  },
  {
    slug: "arquivo",
    domain: "memoria",
    title: "Arquivo de Cicatrizes",
    tagline: "Estudos de caso documentados, com fontes primárias.",
    line: "O território guarda vestígios.",
    href: "/memoria/arquivo/",
    status: "pronto",
    keywords: ["casos", "arquivo"],
  },
  {
    slug: "biomas",
    domain: "territorios",
    title: "Os seis mundos do Brasil",
    tagline: "Amazônia, Cerrado, Caatinga, Mata Atlântica, Pantanal e Pampa.",
    line: "Cada território tem uma memória própria.",
    href: "/territorios/biomas/",
    status: "pronto",
    keywords: ["amazonia", "cerrado", "caatinga", "mata atlantica", "pantanal", "pampa"],
  },
  {
    slug: "meu-territorio",
    domain: "territorios",
    title: "Meu Território",
    tagline: "O perfil ambiental do município que você chama de casa.",
    line: "Qual é a história ambiental do lugar que você chama de casa?",
    href: "/territorios/meu-territorio/",
    status: "pronto",
    keywords: ["municipio", "cidade", "ibge", "minha cidade"],
  },
  {
    slug: "dimensao",
    domain: "territorios",
    title: "A Dimensão da Perda",
    tagline: "Hectares convertidos em tamanhos que cabem na cabeça.",
    line: "Os números têm dimensão.",
    href: "/territorios/dimensao/",
    status: "pronto",
    keywords: ["hectares", "campos de futebol", "km2", "comparar area"],
  },
  {
    slug: "agua",
    domain: "territorios",
    title: "Água que permanece",
    tagline: "A vazão dos rios de um município, comparada com as décadas anteriores.",
    line: "A água também escreve a história das paisagens.",
    href: "/territorios/agua/",
    status: "pronto",
    keywords: ["agua", "rios"],
  },
  {
    slug: "especies",
    domain: "vida",
    title: "Habitantes Esquecidos",
    tagline: "As espécies mais registradas perto de você, sem expor onde vivem.",
    line: "Cada território abriga histórias que nem sempre aparecem nos mapas.",
    href: "/vida/especies/",
    status: "pronto",
    keywords: ["especies", "fauna", "flora", "gbif", "biodiversidade"],
  },
  {
    slug: "regeneracao",
    domain: "vida",
    title: "A Natureza Resiste",
    tagline: "Vegetação que volta, sem confundir com restauração completa.",
    line: "A vegetação pode voltar.",
    href: "/vida/regeneracao/",
    status: "pronto",
    keywords: ["regeneração", "vegetação secundária"],
  },
  {
    slug: "fragmentacao",
    domain: "vida",
    title: "Florestas fragmentadas",
    tagline: "Quanto resta de floresta num recorte do mapa, e em quantos pedaços.",
    line: "O que resta importa.",
    href: "/vida/fragmentacao/",
    status: "pronto",
    keywords: ["fragmentos", "borda"],
  },
  {
    slug: "metodologia",
    domain: "ciencia",
    title: "Metodologia",
    tagline: "O que cada indicador mede, e o que ele não consegue afirmar.",
    line: "Sem dado não é zero.",
    href: "/ciencia/metodologia/",
    status: "pronto",
    keywords: ["metodo", "calculo", "glossario"],
  },
  {
    slug: "fontes",
    domain: "ciencia",
    title: "Fontes e licenças",
    tagline: "O catálogo de dados, com cobertura, licença e limites.",
    line: "Uma descoberta só é completa quando você consegue consultar sua origem.",
    href: "/ciencia/fontes/",
    status: "pronto",
    keywords: ["fontes", "licencas", "dados abertos"],
  },
  {
    slug: "glossario",
    domain: "ciencia",
    title: "Glossário",
    tagline: "Foco, alerta, área queimada, cobertura nativa e outros termos.",
    line: "As palavras certas evitam conclusões erradas.",
    href: "/ciencia/glossario/",
    status: "pronto",
    keywords: ["termos", "definições"],
  },
  {
    slug: "laboratorio",
    domain: "ciencia",
    title: "Laboratório de Dados",
    tagline: "Tabelas reproduzíveis com proveniência.",
    line: "Dados que você consegue refazer.",
    href: "/ciencia/laboratorio/",
    status: "pronto",
    keywords: ["dados", "csv"],
  },
];

export const READY = MODULES.filter((m) => m.status === "pronto");

export function modulesOf(domain: DomainSlug) {
  return MODULES.filter((m) => m.domain === domain);
}

export function moduleBySlug(slug: string) {
  const m = MODULES.find((x) => x.slug === slug);
  if (!m) throw new Error(`Unknown module ${slug}`);
  return m;
}
