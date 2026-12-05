/** Terms that change how a number should be read. Short, precise, sourced in /ciencia/fontes/. */
export interface Term {
  slug: string;
  term: string;
  definition: string;
  notThis: string;
}

export const GLOSSARY: Term[] = [
  {
    slug: "foco-de-calor",
    term: "Foco de calor",
    definition: "Um pixel de imagem de satélite com temperatura bem acima da vizinhança, detectado em uma passagem do satélite.",
    notThis: "Não é um incêndio individual, nem área queimada, nem prova de fogo irregular. Um incêndio pode gerar muitos focos; satélites diferentes veem o mesmo fogo.",
  },
  {
    slug: "area-queimada",
    term: "Área queimada",
    definition: "Superfície classificada como afetada pelo fogo em um período, a partir de imagens de satélite.",
    notThis: "Somar anos recontaria áreas que queimaram mais de uma vez. Área acumulada única exige união espacial ou produto oficial.",
  },
  {
    slug: "alerta",
    term: "Alerta de desmatamento",
    definition: "Indício de alteração recente da cobertura vegetal, gerado por monitoramento de curto prazo (DETER, MapBiomas Alerta).",
    notThis: "Não equivale à taxa anual consolidada e não determina legalidade, autoria ou propriedade.",
  },
  {
    slug: "taxa-anual",
    term: "Desmatamento anual",
    definition: "Área de vegetação nativa suprimida em um ano, medida segundo o calendário, a classe e o método de cada produto. O PRODES usa o ano de agosto a julho.",
    notThis: "PRODES, MapBiomas e outros sistemas não são intercambiáveis: cada um tem recorte e método próprios.",
  },
  {
    slug: "cobertura-nativa",
    term: "Cobertura nativa",
    definition: "O estoque de área classificada como vegetação nativa em um ano: florestas, savanas, campos e áreas úmidas.",
    notThis: "A diferença entre dois anos é mudança líquida; ela não substitui a medida de perda bruta.",
  },
  {
    slug: "vegetacao-secundaria",
    term: "Vegetação secundária",
    definition: "Vegetação que volta a crescer onde a nativa foi removida, classificada pela sua trajetória ao longo dos anos.",
    notThis: "Não equivale à restauração integral de biodiversidade, solo e funções ecológicas.",
  },
  {
    slug: "ocorrencia",
    term: "Ocorrência biológica",
    definition: "O registro datado de que um organismo foi observado ou coletado em um lugar.",
    notThis: "Não é abundância, distribuição completa nem população atual. Ausência de registro não indica extinção.",
  },
  {
    slug: "amazonia-legal",
    term: "Amazônia Legal",
    definition: "Recorte administrativo de nove estados criado para planejamento, maior que o bioma Amazônia e que inclui parte do Cerrado e do Pantanal.",
    notThis: "Não é sinônimo do bioma Amazônia. O PRODES mede a Amazônia Legal.",
  },
  {
    slug: "pm25",
    term: "PM2,5",
    definition: "Partículas em suspensão com até 2,5 micrômetros, medidas em µg/m³. São finas o bastante para chegar aos pulmões.",
    notThis: "A concentração local não identifica a origem: fumaça de queimadas, tráfego e indústria somam-se no mesmo número.",
  },
  {
    slug: "hectare",
    term: "Hectare (ha)",
    definition: "Uma área de 10.000 m², um quadrado de 100 m de lado. 1 km² = 100 ha.",
    notThis: "Hectares não se convertem em número de árvores sem uma estimativa ecológica do lugar.",
  },
  {
    slug: "sem-dado",
    term: "Sem dado não é zero",
    definition: "O site distingue observado, estimado, não disponível, desatualizado e não aplicável.",
    notThis: "Uma lacuna nunca vira zero em gráficos, tabelas ou exportações.",
  },
];
