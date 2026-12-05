"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, ArrowUpRight, Download, Flame, Link2, Star, Wind, X } from "lucide-react";
import { toast } from "sonner";
import { Guardian } from "@/components/mascot/guardian";
import { BrazilMap } from "@/components/terra/brazil-map";
import { MunicipioPicker } from "@/components/terra/municipio-picker";
import { Notice, Skeleton } from "@/components/terra/notice";
import { QualityTag, SourceLine } from "@/components/terra/source-line";
import { useFocos } from "@/components/terra/use-focos";
import { biomeBySlug } from "@/content/biomes";
import { loadMunicipios, municipioMeta, municipioShape, type Municipio, type MunicipioMeta } from "@/lib/ibge";
import { loadAir, windFrom, WHO_PM25_24H, type AirSeries } from "@/lib/openmeteo";
import { countBy } from "@/lib/inpe";
import { useFavorites, MAX_FAVORITES } from "@/lib/favorites";
import { project } from "@/lib/geo";
import { toCsv, downloadText } from "@/lib/csv";
import { useLoad } from "@/lib/use-load";
import { fmt, fmt1, fmtDateTimeBr } from "@/lib/format";
import { km2ToHa, pitches } from "@/lib/units";
import { biomeAt } from "./biome-at";
import { Outline } from "./outline";

function Card({ title, icon, children, className }: { title: string; icon?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <section className={`panel flex flex-col p-5 sm:p-6 ${className ?? ""}`}>
      <h2 className="meta flex items-center gap-2 text-muted-foreground">
        {icon}
        {title}
      </h2>
      <div className="mt-4 flex flex-1 flex-col">{children}</div>
    </section>
  );
}

export function TerritoryTool() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const ibge = Number(params.get("ibge")) || 0;
  const [index, setIndex] = useState<Municipio[] | null>(null);
  const fav = useFavorites();

  useEffect(() => {
    loadMunicipios().then(setIndex, () => setIndex([]));
  }, []);

  const mun = useMemo(() => index?.find((m) => m.id === ibge) ?? null, [index, ibge]);
  const select = (m: Municipio) => router.replace(`${pathname}?ibge=${m.id}`, { scroll: false });

  return (
    <div className="mx-auto mt-10 max-w-[88rem] px-4 sm:px-6">
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
        <MunicipioPicker onSelect={select} size="lg" label="Escolha um município" placeholder="Escolha um município pelo nome ou código IBGE" autoFocus={!ibge} />
        {fav.list.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="meta text-muted-foreground">Seus territórios</span>
            {fav.list.map((m) => (
              <button key={m.id} type="button" onClick={() => select(m)} className="rounded-full border border-border bg-card px-3 py-1.5 text-sm hover:border-musgo">
                {m.nome} <span className="text-muted-foreground">· {m.uf}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {!ibge && (
        <div className="mt-12 grid gap-8 lg:grid-cols-[auto_1fr] lg:items-center">
          <Guardian mood="looking" className="size-40" />
          <div>
            <p className="font-serif text-[clamp(2rem,4vw,3rem)] leading-tight">Qual é a história ambiental do lugar que você chama de casa?</p>
            <p className="mt-3 max-w-xl text-muted-foreground">
              Escolha um dos 5.571 municípios do IBGE. O perfil reúne o limite oficial, o bioma, os focos de calor recentes e o ar de agora, cada número com sua fonte. Não pedimos sua localização.
            </p>
          </div>
        </div>
      )}

      {ibge > 0 && index && !mun && <Notice kind="error" className="mt-8">Não encontramos o código IBGE {ibge}. Confira o número ou busque pelo nome.</Notice>}
      {mun && <Profile key={mun.id} mun={mun} fav={fav} />}
    </div>
  );
}

function Profile({ mun, fav }: { mun: Municipio; fav: ReturnType<typeof useFavorites> }) {
  const meta = useLoad<MunicipioMeta>(`meta:${mun.id}`, (s) => municipioMeta(mun.id, s));
  const shape = useLoad<GeoJSON.Geometry>(`shape:${mun.id}`, (s) => municipioShape(mun.id, s));
  const centroid = meta.status === "ready" ? meta.value.centroid : null;
  const air = useLoad<AirSeries>(centroid ? `air:${mun.id}` : null, (s) => loadAir(centroid!.lat, centroid!.lon, s));
  const { state: focos } = useFocos(168);
  const [biome, setBiome] = useState<string | null | undefined>(undefined);

  useEffect(() => {
    if (centroid) setTimeout(() => setBiome(biomeAt(centroid.lon, centroid.lat)), 0);
  }, [centroid]);

  const mine = focos.status === "ready" ? focos.data.focos.filter((f) => f.ibge === mun.id) : [];
  const last24 = focos.status === "ready" ? mine.filter((f) => f.t >= focos.data.to - 86_400_000).length : 0;
  const bySat = countBy(mine, (f) => f.sat);
  const b = biome ? biomeBySlug(biome) : null;
  const dot = centroid ? project(centroid.lon, centroid.lat) : null;
  const saved = fav.has(mun.id);

  function exportCsv() {
    const rows: Record<string, unknown>[] = [];
    if (meta.status === "ready") {
      rows.push({ indicador: "Área territorial", valor: meta.value.areaKm2, unidade: "km²", periodo: "malha vigente", fonte: "IBGE, malhas territoriais (API v3)" });
    }
    if (b) rows.push({ indicador: "Bioma no centro do município", valor: b.name, unidade: "", periodo: "limites IBGE 2019", fonte: "IBGE via INPE TerraBrasilis (ilustrativo)" });
    if (focos.status === "ready") {
      rows.push({ indicador: "Focos de calor, todos os satélites", valor: mine.length, unidade: "focos", periodo: "últimos 7 dias (UTC)", fonte: "INPE, Programa Queimadas" });
    }
    if (air.status === "ready") {
      rows.push({ indicador: "PM2,5 agora (modelo)", valor: air.value.current.pm25 ?? "", unidade: "µg/m³", periodo: new Date(air.value.current.t).toISOString(), fonte: "Open-Meteo, CAMS" });
    }
    const csv = toCsv(rows, ["indicador", "valor", "unidade", "periodo", "fonte"], {
      territorio: `${mun.nome} (${mun.uf}), código IBGE ${mun.id}`,
      gerado_em: new Date().toISOString(),
      aviso: "Sem dado não é zero. Indicadores ausentes não foram incluídos.",
      gerado_por: "Gatoterra (gatoterra.vercel.app)",
    });
    downloadText(`gatoterra-${mun.id}.csv`, csv);
  }

  return (
    <article className="mt-10" aria-labelledby="perfil">
      <header className="flex flex-wrap items-end justify-between gap-6 border-b border-border pb-8">
        <div>
          <p className="meta text-folha">
            Perfil ambiental · {mun.uf} · IBGE {mun.id}
          </p>
          <h2 id="perfil" className="display mt-3 text-[clamp(3rem,8vw,6rem)]">
            {mun.nome}
          </h2>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className="btn btn-outline h-10 px-3 text-sm"
            aria-pressed={saved}
            onClick={() => {
              const ok = fav.toggle(mun);
              if (!ok) toast(`Você já guardou ${MAX_FAVORITES} territórios. Remova um para guardar outro.`);
            }}
          >
            {saved ? <X className="size-4" aria-hidden /> : <Star className="size-4" aria-hidden />}
            {saved ? "Remover dos meus territórios" : "Guardar neste aparelho"}
          </button>
          <button
            type="button"
            className="btn btn-outline h-10 px-3 text-sm"
            onClick={() => navigator.clipboard?.writeText(window.location.href).then(() => toast.success("Link copiado. Ele leva ao mesmo município."))}
          >
            <Link2 className="size-4" aria-hidden /> Copiar link
          </button>
          <button type="button" className="btn btn-primary h-10 px-3 text-sm" onClick={exportCsv}>
            <Download className="size-4" aria-hidden /> CSV do perfil
          </button>
        </div>
      </header>

      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <Card title="Território">
          {shape.status === "ready" ? <Outline shape={shape.value} name={mun.nome} /> : shape.status === "loading" ? <Skeleton className="aspect-square w-full" /> : <Notice kind="error" compact>O limite não carregou.</Notice>}
          {meta.status === "ready" && (
            <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-border pt-4">
              <div>
                <dt className="meta text-muted-foreground">Área oficial</dt>
                <dd className="mt-1 font-serif text-3xl tabular">{fmt1(meta.value.areaKm2)} km²</dd>
                <dd className="meta text-muted-foreground">{fmt(km2ToHa(meta.value.areaKm2))} ha</dd>
              </div>
              <div>
                <dt className="meta text-muted-foreground">Em campos de futebol</dt>
                <dd className="mt-1 font-serif text-3xl tabular">{fmt(pitches(km2ToHa(meta.value.areaKm2)))}</dd>
                <dd className="meta text-muted-foreground">105 × 68 m cada</dd>
              </div>
            </dl>
          )}
          <SourceLine className="mt-auto pt-4" sourceId="ibge-malhas" extra="malha vigente" />
        </Card>

        <Card title="Onde fica">
          <BrazilMap highlightBiome={biome ?? undefined} biomeTints={b ? { [b.slug]: b.tint } : undefined} title={`Localização de ${mun.nome} no Brasil`}>
            {dot && (
              <g>
                <circle cx={dot[0]} cy={dot[1]} r={16} fill="var(--brasa)" fillOpacity={0.18} />
                <circle cx={dot[0]} cy={dot[1]} r={6} fill="var(--papel)" stroke="var(--floresta)" strokeWidth={2.5} />
              </g>
            )}
          </BrazilMap>
          {biome === undefined && <Skeleton className="mt-3 h-6 w-40" />}
          {b && (
            <div className="mt-3">
              <p className="font-serif text-2xl">
                Bioma {b.name}
                <span className="text-muted-foreground italic"> · {b.epithet}</span>
              </p>
              <p className="mt-1 text-sm text-muted-foreground">Pelo centro do município. Um município pode atravessar mais de um bioma.</p>
              <Link href={`/territorios/biomas/${b.slug}/`} className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-folha">
                Conhecer o bioma <ArrowRight className="size-4" aria-hidden />
              </Link>
            </div>
          )}
          {biome === null && <p className="mt-3 text-sm text-muted-foreground">O centro do município ficou fora do desenho simplificado dos biomas (comum no litoral).</p>}
        </Card>

        <Card title="Fogo nos últimos 7 dias" icon={<Flame className="size-3.5 text-brasa" aria-hidden />}>
          {focos.status === "loading" && <Notice kind="loading" compact>Consultando os arquivos do INPE…</Notice>}
          {focos.status === "error" && <Notice kind="error" compact>{focos.message}</Notice>}
          {focos.status === "ready" && (
            <>
              <p className="font-serif text-[4rem] leading-none tabular">{fmt(mine.length)}</p>
              <p className="mt-1">focos de calor, todos os satélites somados.</p>
              <p className="mt-3 text-sm text-muted-foreground">
                {mine.length === 0
                  ? "Nenhum registro disponível neste recorte. Isso não confirma ausência de fogo: nuvens e horário das passagens limitam a detecção."
                  : `${fmt(last24)} nas últimas 24 horas. ${bySat.map(([s, n]) => `${s}: ${n}`).join(" · ")}. O mesmo fogo pode ser visto por mais de um satélite.`}
              </p>
              <Link href={`/monitor/focos/?ibge=${mun.id}&janela=168`} className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-folha">
                Ver os registros no mapa <ArrowRight className="size-4" aria-hidden />
              </Link>
              <SourceLine className="mt-auto pt-4" sourceId="inpe-queimadas" period="7 dias" extra={`consultado ${fmtDateTimeBr(new Date(focos.data.fetchedAt))}`} />
            </>
          )}
        </Card>

        <Card title="O ar agora" icon={<Wind className="size-3.5" aria-hidden />}>
          {air.status === "loading" && <Notice kind="loading" compact>Consultando o modelo de qualidade do ar…</Notice>}
          {air.status === "error" && <Notice kind="error" compact>{air.message}</Notice>}
          {air.status === "ready" && (
            <>
              <div className="flex items-start justify-between gap-2">
                <p className="flex items-baseline gap-2">
                  <span className="font-serif text-[4rem] leading-none tabular">{air.value.current.pm25 === null ? "—" : fmt1(air.value.current.pm25)}</span>
                  <span className="meta text-muted-foreground">µg/m³ PM2,5</span>
                </p>
                <QualityTag quality="estimated" />
              </div>
              <p className="mt-2 text-sm text-muted-foreground">
                Valor de modelo para a hora atual. A diretriz da OMS para a média de 24 horas é {WHO_PM25_24H} µg/m³. Vento de{" "}
                {air.value.current.windDir === null ? "direção indisponível" : windFrom(air.value.current.windDir)}
                {air.value.current.wind === null ? "" : `, ${fmt1(air.value.current.wind)} km/h`}.
              </p>
              <Link href={`/monitor/atmosfera/?ibge=${mun.id}`} className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-folha">
                Ver as últimas 48 horas <ArrowRight className="size-4" aria-hidden />
              </Link>
              <SourceLine className="mt-auto pt-4" sourceId="open-meteo" extra="modelo CAMS, não estação" />
            </>
          )}
        </Card>

        <Card title="Quem vive aqui">
          <p className="font-serif text-2xl leading-snug">Cada território abriga histórias que nem sempre aparecem nos mapas.</p>
          <p className="mt-2 text-sm text-muted-foreground">As espécies mais registradas perto de {mun.nome} no GBIF, sem revelar onde cada uma foi vista.</p>
          <Link href={`/vida/especies/?ibge=${mun.id}`} className="btn btn-outline mt-auto w-fit">
            Ver as espécies <ArrowRight className="size-4" aria-hidden />
          </Link>
        </Card>

        <Card title="Cobertura e perda de vegetação">
          <div className="flex items-center gap-2">
            <QualityTag quality="missing" />
          </div>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            Séries de cobertura nativa, perda e área queimada por município ainda não estão publicadas aqui: preferimos mostrar a lacuna a inventar um número. Enquanto isso, a plataforma do MapBiomas tem o recorte municipal completo.
          </p>
          <a href="https://plataforma.brasil.mapbiomas.org/" target="_blank" rel="noopener noreferrer" className="btn btn-outline mt-auto w-fit">
            Abrir o MapBiomas <ArrowUpRight className="size-4" aria-hidden />
          </a>
        </Card>
      </div>
    </article>
  );
}
