<div align="center">

<img src="public/brand/gatoterra-mark.svg" alt="Gatoterra" width="96" height="96" />

<h1>Gatoterra</h1>

<p><strong>A Terra tem memória.</strong></p>

<p>Parte do <a href="https://gatlas-explorer.vercel.app/gatolab/"><strong>Gatolab</strong></a>: <a href="https://gatelite.vercel.app">Gatélite</a> observa, <a href="https://gatlas-explorer.vercel.app">Gatlas</a> descobre, Gatoterra preserva.</p>

<p>Observatório ambiental independente: fogo, desmatamento, ar e biodiversidade no Brasil, contados com dados abertos e com a fonte de cada número à vista, guiados por um gato guardião.</p>

<p>
  <a href="https://gatoterra.vercel.app"><img alt="Site" src="https://img.shields.io/badge/site-gatoterra.vercel.app-263E2B?style=flat-square" /></a>
  <img alt="Next.js 16" src="https://img.shields.io/badge/Next.js-16-263E2B?style=flat-square&logo=nextdotjs&logoColor=white" />
  <img alt="React 19" src="https://img.shields.io/badge/React-19-263E2B?style=flat-square&logo=react&logoColor=white" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-strict-263E2B?style=flat-square&logo=typescript&logoColor=white" />
  <img alt="Tailwind CSS 4" src="https://img.shields.io/badge/Tailwind_CSS-4-263E2B?style=flat-square&logo=tailwindcss&logoColor=white" />
  <img alt="Static export" src="https://img.shields.io/badge/deploy-static_export-8FBF6A?style=flat-square" />
  <a href="LICENSE"><img alt="Licença MIT" src="https://img.shields.io/badge/licen%C3%A7a-MIT-8FBF6A?style=flat-square" /></a>
</p>

</div>

---

## O que é

O Gatoterra transforma dados públicos sobre o meio ambiente brasileiro em experiências que qualquer pessoa entende, sem perder o rigor de quem produziu o dado. Cada número mostra fonte, período, unidade e o que ele **não** diz. O site é estático: as consultas saem do navegador direto para INPE (Queimadas e TerraBrasilis), IBGE, Open-Meteo, NASA e GBIF; as séries históricas longas são agregadas por um script e publicadas como JSON. Não há conta, servidor de dados, anúncios nem rastreamento, e o site nunca pede a sua localização.

## Telas

<table>
  <tr>
    <td width="50%"><img src="docs/prints/inicio.jpg" alt="Página inicial do Gatoterra" /><br /><sub><b>Início</b> · focos de agora e por onde começar</sub></td>
    <td width="50%"><img src="docs/prints/panorama-do-fogo.jpg" alt="Panorama do Fogo" /><br /><sub><b>Panorama do Fogo</b> · duas semanas de focos em um painel</sub></td>
  </tr>
  <tr>
    <td><img src="docs/prints/alertas-deter.jpg" alt="Alertas de desmatamento DETER" /><br /><sub><b>Alertas</b> · DETER na Amazônia e no Cerrado</sub></td>
    <td><img src="docs/prints/memoria-da-terra.jpg" alt="Memória da Terra" /><br /><sub><b>Memória da Terra</b> · PRODES por bioma, estado e município</sub></td>
  </tr>
  <tr>
    <td><img src="docs/prints/historico-do-fogo.jpg" alt="Histórico do fogo" /><br /><sub><b>Histórico do fogo</b> · satélite de referência desde 2003</sub></td>
    <td><img src="docs/prints/agua.jpg" alt="Água que permanece" /><br /><sub><b>Água que permanece</b> · vazão do rio contra as décadas</sub></td>
  </tr>
  <tr>
    <td><img src="docs/prints/florestas-fragmentadas.jpg" alt="Florestas fragmentadas" /><br /><sub><b>Florestas fragmentadas</b> · fragmentos no mapa PRODES</sub></td>
    <td><img src="docs/prints/arquivo-de-cicatrizes.jpg" alt="Arquivo de Cicatrizes" /><br /><sub><b>Arquivo de Cicatrizes</b> · estudos de caso com fontes primárias</sub></td>
  </tr>
</table>

## Experiências

| Domínio | Experiência | Pergunta | Fonte principal |
| --- | --- | --- | --- |
| Monitor | Terra em Chamas | Onde há focos de calor agora? | INPE, Programa Queimadas (CSV diário) |
| Monitor | Para Onde Vai a Fumaça? | Como está o ar de um município? | Open-Meteo (modelo CAMS) |
| Monitor | Panorama do Fogo | Como foram as últimas duas semanas? | INPE, Programa Queimadas |
| Monitor | Alertas de desmatamento | Onde o DETER alertou nos últimos meses? | INPE TerraBrasilis (DETER, WFS e WMS) |
| Monitor | Histórico do fogo | Como o fogo variou desde 2003? | INPE, satélite de referência (séries anuais) |
| Memória | O Que Já Foi Verde | Como era esta paisagem? | NASA GIBS (MODIS Terra) |
| Memória | Relógio da Floresta | Quanto se perde por segundo, na média? | MapBiomas Alerta, INPE PRODES |
| Memória | Memória da Terra | Quanto cada bioma, estado e município perdeu? | INPE PRODES (painel oficial) |
| Memória | Arquivo de Cicatrizes | O que aconteceu em casos marcantes? | INPE Queimadas, DETER, NASA GIBS |
| Territórios | Os seis mundos do Brasil | Como é cada bioma? | IBGE, MapBiomas, INPE |
| Territórios | Meu Território | Qual é a história ambiental do meu município? | IBGE, INPE, Open-Meteo |
| Territórios | A Dimensão da Perda | Quanto é um milhão de hectares? | MapBiomas, INPE, IBGE |
| Territórios | Água que permanece | O rio do meu município está mais seco? | Open-Meteo Flood API (GloFAS), desde 1997 |
| Vida | Habitantes Esquecidos | Quem vive perto de mim? | GBIF |
| Vida | A Natureza Resiste | O verde volta ao longo dos anos? | NASA MODIS NDVI (ORNL DAAC) |
| Vida | Florestas fragmentadas | Em quantos pedaços está a floresta? | INPE PRODES (mapa de cobertura, WMS) |
| Ciência | Metodologia, Fontes e Glossário | Como sabemos o que sabemos? | Todas |
| Ciência | Laboratório de Dados | Posso refazer as tabelas? | CSV e JSON com proveniência |

Todas as experiências estão prontas: cada uma tem fonte, período, método, estado de erro e alternativa acessível.

## Contrato científico

- Sem dado não é zero: uma lacuna continua lacuna na tela, no gráfico e no CSV.
- Foco de calor não é incêndio, nem área queimada, nem prova de causa.
- Alerta não é taxa anual; bioma não é Amazônia Legal.
- Estimativas e valores de modelo levam o selo de estimativa.
- Imagem de satélite ilustra a mudança; a medição está na fonte citada.

Detalhes em `/ciencia/metodologia/`.

## Design

Uma floresta que se abre. A página inicial começa numa paisagem parada sob névoa; ao rolar, uma janela de mata viva cresce até tomar a tela. O conteúdo fica em folhas de papel arredondadas sobre uma moldura verde-noite, e cada página abre com uma fotografia de floresta sob um véu verde.

- **Tipografia:** Arimo para títulos, texto e números (algarismos tabulares), com um acento em Instrument Serif itálico.
- **Cor:** Floresta `#263E2B`, Folha `#365B3E`, Musgo `#78936C`, Broto `#8FBF6A` e Papel `#F2F3E9`. Brasa `#A44D32` fica reservada para fogo e perda, Água `#2F6382` para ar e água, e nunca são o único sinal. Só tema claro, com contraste AA.
- **Ação:** pílula em degradê de broto com ponta redonda de seta; pílula escura como ação secundária.
- **Rodapé:** uma serra pontilhada (dither ordenado) em seis cristas verdes, com névoa que se move, abre com o ponteiro e mostra a altitude da crista; o gato guardião fica de pé sobre ela.
- **Mascote:** o gato guardião, a mesma silhueta do Gatlas e do Gatélite, em verdes, com um broto na cabeça e pixels que se soltam da cauda.

## Stack

| Camada | Escolha |
| --- | --- |
| Framework | Next.js 16 (App Router, `output: "export"`) |
| UI | React 19, shadcn/ui (base-nova sobre Base UI), Tailwind CSS 4, lucide-react, framer-motion |
| Mapas | d3-geo, com o Brasil, as UFs e os biomas pré-projetados em SVG |
| Acessibilidade | Painel SeeB (`seeb-widget.pages.dev`) |
| Qualidade | TypeScript estrito, ESLint, testes com `node --test` |
| Deploy | Vercel, export estático |

## Começando

Requisitos: Node.js 22 ou superior (os testes usam a remoção de tipos nativa do Node).

```bash
git clone https://github.com/devrafcks/gatoterra.git
cd gatoterra
npm install
npm run dev
```

Abra http://localhost:3000.

| Script | O que faz |
| --- | --- |
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` | Export estático em `out/` |
| `npm run lint` | ESLint |
| `npm run typecheck` | Gera tipos de rota e roda `tsc` |
| `npm test` | Testes de unidades, CSV, INPE e IBGE |
| `npm run data` | Regenera o índice de municípios e o desenho do Brasil e dos biomas |
| `npm run history` | Agrega o histórico do fogo (2003 em diante), o PRODES e os alertas dos casos em `public/data/` |
| `npm run assets` | Renderiza favicon, ícones e cartões Open Graph |

`npm run assets` usa o Microsoft Edge ou o Google Chrome instalado (via `playwright-core`, sem baixar navegador). `scripts/fetch-media.mjs` baixa os pares de imagens da NASA GIBS. `node scripts/screenshots.mjs <url>` refaz as telas deste README em `docs/prints/`.

Não há variáveis de ambiente. A URL canônica (`https://gatoterra.vercel.app`) e a data de revisão dos dados ficam em `src/lib/site.ts`.

## Estrutura

```
src/
  app/                  rotas, metadados, sitemap, robots, manifest, ícones
  features/<módulo>/    ferramenta de cada experiência
  content/              biomas, indicadores revisados, fontes, glossário, pares de imagens
  components/layout/    cabeçalho, rodapé, abertura das páginas, busca
  components/terra/     mapa, avisos, linha de fonte, antes e depois, seletor de município
  components/ui/        shadcn/ui, rodapé da serra e abertura em vídeo
  components/mascot/    sprite SVG do gato guardião
  lib/                  http, INPE, IBGE, Open-Meteo, GBIF, unidades, CSV
public/
  data/                 índice dos 5.571 municípios, histórico do fogo, PRODES e casos
  media/                pares de satélite, fotos e vídeo de floresta
  og/  brand/  icons/   rasters gerados
scripts/                dados, mídia e assets
```

## Dados e privacidade

Os dados pertencem às instituições que os produzem; licenças e limites estão em `/ciencia/fontes/`. O único dado guardado no aparelho é a lista de até 10 territórios favoritos, em `localStorage`. Links compartilhados levam só o código IBGE do município. Detalhes em `/privacidade/`.

## Créditos de mídia

- Fotografias de floresta: [Unsplash](https://unsplash.com), sob a licença Unsplash.
- Vídeo da abertura: [Mixkit](https://mixkit.co/free-stock-video/abundant-trees-in-a-jungle-5039/), sob a licença Mixkit.
- Imagens de satélite: NASA GIBS / MODIS Terra, domínio público.
- Fotos de espécies: autores indicados em cada cartão, via GBIF (CC0 ou CC BY).

## Contribuindo

Correções de dados, novas fontes abertas e melhorias de acessibilidade são bem-vindas. Abra uma issue descrevendo a pergunta, a fonte proposta (com licença e suporte a CORS) e o que o dado não diz.

## Licença

[MIT](LICENSE). Dados e mídias de terceiros seguem as licenças de cada fonte.
