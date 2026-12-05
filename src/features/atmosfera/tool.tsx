"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, Download, Link2 } from "lucide-react";
import { toast } from "sonner";
import { Guardian } from "@/components/mascot/guardian";
import { MunicipioPicker } from "@/components/terra/municipio-picker";
import { Notice, Skeleton } from "@/components/terra/notice";
import { QualityTag, SourceLine } from "@/components/terra/source-line";
import { loadMunicipios, municipioMeta, type Municipio } from "@/lib/ibge";
import { loadAir, windFrom, WHO_PM10_24H, WHO_PM25_24H } from "@/lib/openmeteo";
import { useLoad } from "@/lib/use-load";
import { downloadText, toCsv } from "@/lib/csv";
import { fmt1, fmtDateTimeBr } from "@/lib/format";
import { AirChart } from "./air-chart";

const SUGGESTIONS = [
  { id: 5103403, nome: "Cuiabá", uf: "MT" },
  { id: 1302603, nome: "Manaus", uf: "AM" },
  { id: 1100205, nome: "Porto Velho", uf: "RO" },
  { id: 5300108, nome: "Brasília", uf: "DF" },
  { id: 3550308, nome: "São Paulo", uf: "SP" },
];

export function AtmosphereTool() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const ibge = Number(params.get("ibge")) || 0;
  const [index, setIndex] = useState<Municipio[] | null>(null);
  useEffect(() => {
    loadMunicipios().then(setIndex, () => setIndex([]));
  }, []);
  const mun = useMemo(() => index?.find((m) => m.id === ibge) ?? null, [index, ibge]);
  const select = (id: number) => router.replace(`${pathname}?ibge=${id}`, { scroll: false });

  return (
    <div className="mx-auto mt-10 max-w-[88rem] px-4 sm:px-6">
      <MunicipioPicker onSelect={(m) => select(m.id)} size="lg" label="Escolha um município" placeholder="Escolha um município para ver o ar de lá" autoFocus={!ibge} />
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span className="meta text-muted-foreground">Experimente</span>
        {SUGGESTIONS.map((s) => (
          <button key={s.id} type="button" onClick={() => select(s.id)} aria-pressed={s.id === ibge} className="rounded-full border border-border bg-card px-3 py-1.5 text-sm hover:border-musgo aria-pressed:border-folha aria-pressed:bg-folha aria-pressed:text-primary-foreground">
            {s.nome} <span className="opacity-70">· {s.uf}</span>
          </button>
        ))}
      </div>
      {!ibge && (
        <div className="mt-12 grid gap-8 lg:grid-cols-[auto_1fr] lg:items-center">
          <Guardian mood="looking" className="size-36" />
          <p className="max-w-2xl font-serif text-[clamp(1.8rem,3.4vw,2.6rem)] leading-tight">
            A fumaça de uma queimada pode viajar centenas de quilômetros. Escolha um lugar para ver as partículas no ar e de onde vem o vento.
          </p>
        </div>
      )}
      {ibge > 0 && index && !mun && <Notice kind="error" className="mt-8">Não encontramos o código IBGE {ibge}.</Notice>}
      {mun && <Air key={mun.id} mun={mun} />}
    </div>
  );
}

function Air({ mun }: { mun: Municipio }) {
  const meta = useLoad(`meta:${mun.id}`, (s) => municipioMeta(mun.id, s));
  const c = meta.status === "ready" ? meta.value.centroid : null;
  const air = useLoad(c ? `air:${mun.id}` : null, (s) => loadAir(c!.lat, c!.lon, s));
  const err = meta.status === "error" ? meta.message : air.status === "error" ? air.message : null;

  if (err) return <Notice kind="error" className="mt-8">{err}</Notice>;
  if (air.status !== "ready") {
    return (
      <div className="mt-10 grid gap-4">
        <Skeleton className="h-28 w-full" />
        <Skeleton className="h-80 w-full" />
      </div>
    );
  }
  const a = air.value;
  const now = a.current;
  const past24 = a.pm25.filter((v, i): v is number => v !== null && a.times[i] <= now.t && a.times[i] > now.t - 86_400_000);
  const mean24 = past24.length >= 18 ? past24.reduce((s, v) => s + v, 0) / past24.length : null;

  function exportCsv() {
    const csv = toCsv(
      a.times.map((t, i) => ({ hora_utc: new Date(t).toISOString(), pm25_ugm3: a.pm25[i] ?? "", pm10_ugm3: a.pm10[i] ?? "", vento_kmh: a.wind[i] ?? "", vento_direcao_graus: a.windDir[i] ?? "" })),
      ["hora_utc", "pm25_ugm3", "pm10_ugm3", "vento_kmh", "vento_direcao_graus"],
      {
        territorio: `${mun.nome} (${mun.uf}), código IBGE ${mun.id}, centro do município`,
        fonte: "Open-Meteo Air Quality (CAMS) e Open-Meteo Forecast",
        aviso: "Valores de modelo, não de estação. Células vazias são horas sem dado, não zero.",
        consultado_em: new Date(a.fetchedAt).toISOString(),
      },
    );
    downloadText(`gatoterra-ar-${mun.id}.csv`, csv);
  }

  return (
    <article className="mt-10" aria-labelledby="ar-titulo">
      <header className="flex flex-wrap items-end justify-between gap-6 border-b border-border pb-6">
        <div>
          <p className="meta text-agua">Ar e vento · {mun.uf} · centro do município</p>
          <h2 id="ar-titulo" className="display mt-2 text-[clamp(2.6rem,6vw,4.6rem)]">{mun.nome}</h2>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn btn-outline h-10 px-3 text-sm" onClick={() => navigator.clipboard?.writeText(window.location.href).then(() => toast.success("Link copiado."))}>
            <Link2 className="size-4" aria-hidden /> Copiar link
          </button>
          <button type="button" className="btn btn-primary h-10 px-3 text-sm" onClick={exportCsv}>
            <Download className="size-4" aria-hidden /> CSV das 48 horas
          </button>
        </div>
      </header>

      <dl className="grid gap-px overflow-hidden rounded-xl border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
        {[
          { k: "PM2,5 agora", v: now.pm25, u: "µg/m³", d: `diretriz OMS 24h: ${WHO_PM25_24H}` },
          { k: "Média das últimas 24h", v: mean24, u: "µg/m³", d: mean24 === null ? "horas insuficientes para a média" : mean24 > WHO_PM25_24H ? "acima da diretriz da OMS" : "dentro da diretriz da OMS" },
          { k: "PM10 agora", v: now.pm10, u: "µg/m³", d: `diretriz OMS 24h: ${WHO_PM10_24H}` },
          { k: "Vento agora", v: now.wind, u: "km/h", d: now.windDir === null ? "direção indisponível" : `vindo de ${windFrom(now.windDir)}` },
        ].map((s) => (
          <div key={s.k} className="bg-card p-5">
            <dt className="meta text-muted-foreground">{s.k}</dt>
            <dd className="mt-2 flex items-baseline gap-2">
              <span className="font-serif text-5xl leading-none tabular">{s.v === null ? "—" : fmt1(s.v)}</span>
              <span className="meta text-muted-foreground">{s.u}</span>
            </dd>
            <dd className="mt-2 text-sm text-muted-foreground">{s.d}</dd>
          </div>
        ))}
      </dl>

      <div className="panel mt-4 p-5 sm:p-7">
        <AirChart air={a} />
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
          <SourceLine sourceId="open-meteo" extra={`consultado ${fmtDateTimeBr(new Date(a.fetchedAt))}`} />
          <QualityTag quality="estimated" />
        </div>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <Notice kind="info">
          Estes valores vêm de um modelo atmosférico (CAMS) para o centro do município, não de uma estação de medição. Servem para entender a tendência, não como orientação de saúde. Para alertas oficiais, siga a Defesa Civil e as secretarias de saúde e de meio ambiente.
        </Notice>
        <Link href={`/territorios/meu-territorio/?ibge=${mun.id}`} className="panel group flex items-center justify-between gap-4 p-5 hover:border-musgo">
          <span>
            <span className="meta text-folha">Perfil completo</span>
            <span className="mt-1 block font-serif text-2xl">{mun.nome} em Meu Território</span>
          </span>
          <ArrowRight className="size-5 text-folha transition-transform group-hover:translate-x-1" aria-hidden />
        </Link>
      </div>
    </article>
  );
}
