"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Download, Link2, Pause, Play, RotateCw } from "lucide-react";
import { toast } from "sonner";
import { BrazilMap } from "@/components/terra/brazil-map";
import { FocosGrid, FocosGridLegend } from "@/components/terra/focos-grid";
import { Notice, Skeleton } from "@/components/terra/notice";
import { SourceLine } from "@/components/terra/source-line";
import { useFocos } from "@/components/terra/use-focos";
import { BIOMES } from "@/content/biomes";
import { countBy, WINDOWS, type Focus, type Window } from "@/lib/inpe";
import { toCsv, downloadText } from "@/lib/csv";
import { fmt, fmtDateTimeBr, fmtPct, fmtUtc } from "@/lib/format";
import { relativeChange } from "@/lib/units";
import { cn } from "@/lib/utils";

const UFS = ["AC", "AL", "AP", "AM", "BA", "CE", "DF", "ES", "GO", "MA", "MT", "MS", "MG", "PA", "PB", "PR", "PE", "PI", "RJ", "RN", "RS", "RO", "RR", "SC", "SP", "SE", "TO"];
const brTime = new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit", timeZone: "America/Sao_Paulo" });

function readWindow(v: string | null): Window {
  return v === "48" ? 48 : v === "168" ? 168 : 24;
}

function Select({ label, value, onChange, children }: { label: string; value: string; onChange: (v: string) => void; children: React.ReactNode }) {
  return (
    <label className="grid gap-1.5">
      <span className="meta text-muted-foreground">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-11 rounded-lg border border-input bg-card px-3 text-[0.95rem] outline-none focus-visible:border-folha focus-visible:ring-2 focus-visible:ring-folha/25"
      >
        {children}
      </select>
    </label>
  );
}

export function FocosTool() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const hours = readWindow(params.get("janela"));
  const uf = UFS.includes(params.get("uf") ?? "") ? params.get("uf")! : "";
  const bioma = BIOMES.some((b) => b.inpeName === params.get("bioma")) ? params.get("bioma")! : "";
  const sat = params.get("satelite") ?? "";
  const ibge = Number(params.get("ibge")) || 0;

  // Twice the window for 24 h and 48 h, so the previous period can be compared.
  const loadHours = hours === 168 ? 168 : hours * 2;
  const { state, retry } = useFocos(loadHours);

  const set = (patch: Record<string, string>) => {
    const next = new URLSearchParams(params.toString());
    for (const [k, v] of Object.entries(patch)) {
      if (v) next.set(k, v);
      else next.delete(k);
    }
    router.replace(`${pathname}?${next.toString()}`, { scroll: false });
  };

  const data = state.status === "ready" ? state.data : null;
  const to = data?.to ?? 0;
  const from = to - hours * 3600_000;
  const prevFrom = from - hours * 3600_000;

  const match = (f: Focus) => (!uf || f.uf === uf) && (!bioma || f.bioma === bioma) && (!sat || f.sat === sat) && (!ibge || f.ibge === ibge);

  const { current, previous, satellites } = useMemo(() => {
    const all = data?.focos ?? [];
    const sats = countBy(
      all.filter((f) => f.t >= from),
      (f) => f.sat,
    );
    const cur: Focus[] = [];
    const prev: Focus[] = [];
    for (const f of all) {
      if (!match(f)) continue;
      if (f.t >= from) cur.push(f);
      else if (f.t >= prevFrom && hours !== 168) prev.push(f);
    }
    cur.sort((a, b) => b.t - a.t);
    return { current: cur, previous: prev, satellites: sats };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, uf, bioma, sat, ibge, hours, from, prevFrom]);

  // Timeline: cumulative detections up to the playhead.
  const [play, setPlay] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [head, setHead] = useState(1);
  const raf = useRef(0);
  useEffect(() => {
    if (!play) return;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      setHead((h) => {
        const next = h + (dt * speed) / 12;
        if (next >= 1) {
          setPlay(false);
          return 1;
        }
        return next;
      });
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, [play, speed]);
  const headTime = from + head * (to - from);
  const visible = head >= 1 ? current : current.filter((f) => f.t <= headTime);

  const byBiome = countBy(current, (f) => f.bioma);
  const byMun = countBy(current, (f) => (f.municipio ? `${f.municipio}|${f.uf}|${f.ibge}` : "")).slice(0, 10);
  const byDay = countBy(current, (f) => new Date(f.t).toISOString().slice(0, 10)).sort((a, b) => a[0].localeCompare(b[0]));
  const maxCell = Math.max(1, ...countBy(current, (f) => `${Math.round(f.lat * 4)}:${Math.round(f.lon * 4)}`).map(([, n]) => n));
  const change = sat && hours !== 168 ? relativeChange(previous.length, current.length) : null;

  const recorte = [uf || "Brasil", bioma, sat, ibge ? `município ${ibge}` : ""].filter(Boolean).join(" · ");

  function exportCsv() {
    const rows = current.map((f) => ({
      data_hora_utc: new Date(f.t).toISOString(),
      latitude: f.lat,
      longitude: f.lon,
      satelite: f.sat,
      municipio: f.municipio,
      uf: f.uf,
      municipio_ibge: f.ibge || "",
      bioma: f.bioma,
      frp_mw: f.frp ?? "",
    }));
    const csv = toCsv(rows, ["data_hora_utc", "latitude", "longitude", "satelite", "municipio", "uf", "municipio_ibge", "bioma", "frp_mw"], {
      fonte: "INPE, Programa Queimadas, arquivos diários de focos (dataserver-coids.inpe.br)",
      arquivos: data?.files.join(" ") ?? "",
      recorte,
      periodo_utc: `${new Date(from).toISOString()} a ${new Date(to).toISOString()}`,
      consultado_em: new Date(data?.fetchedAt ?? Date.now()).toISOString(),
      aviso: "Foco de calor não é incêndio individual nem área queimada. Satélites diferentes podem detectar o mesmo fogo.",
      gerado_por: "Gatoterra (gatoterra.vercel.app)",
    });
    downloadText(`gatoterra-focos-${hours}h-${new Date(to).toISOString().slice(0, 13)}.csv`, csv);
  }

  return (
    <div className="mx-auto mt-10 max-w-[88rem] px-4 sm:px-6">
      <form className="panel grid gap-4 p-4 sm:grid-cols-2 sm:p-5 lg:grid-cols-[auto_1fr_1fr_1fr_auto]" onSubmit={(e) => e.preventDefault()} aria-label="Filtros">
        <fieldset className="grid gap-1.5">
          <legend className="meta mb-1.5 text-muted-foreground">Janela</legend>
          <div className="flex h-11 rounded-lg border border-input bg-card p-1" role="radiogroup">
            {WINDOWS.map((w) => (
              <button
                key={w.hours}
                type="button"
                role="radio"
                aria-checked={hours === w.hours}
                onClick={() => set({ janela: w.hours === 24 ? "" : String(w.hours) })}
                className={cn("rounded-md px-3 text-sm whitespace-nowrap transition-colors", hours === w.hours ? "bg-folha text-primary-foreground" : "hover:bg-muted")}
              >
                {w.label}
              </button>
            ))}
          </div>
        </fieldset>
        <Select label="Estado" value={uf} onChange={(v) => set({ uf: v })}>
          <option value="">Brasil inteiro</option>
          {UFS.map((u) => (
            <option key={u} value={u}>
              {u}
            </option>
          ))}
        </Select>
        <Select label="Bioma" value={bioma} onChange={(v) => set({ bioma: v })}>
          <option value="">Todos os biomas</option>
          {BIOMES.map((b) => (
            <option key={b.slug} value={b.inpeName}>
              {b.name}
            </option>
          ))}
        </Select>
        <Select label="Satélite" value={sat} onChange={(v) => set({ satelite: v })}>
          <option value="">Todos os satélites</option>
          {(satellites.length ? satellites : sat ? [[sat, 0] as [string, number]] : []).map(([s, n]) => (
            <option key={s} value={s}>
              {s} {n ? `(${fmt(n)})` : ""}
            </option>
          ))}
        </Select>
        <div className="flex items-end gap-2">
          <button
            type="button"
            className="btn btn-outline h-11 px-3 text-sm"
            onClick={() => {
              navigator.clipboard?.writeText(window.location.href).then(() => toast.success("Link do recorte copiado."));
            }}
          >
            <Link2 className="size-4" aria-hidden /> Copiar link
          </button>
          <button type="button" className="btn btn-primary h-11 px-3 text-sm" onClick={exportCsv} disabled={!current.length}>
            <Download className="size-4" aria-hidden /> CSV
          </button>
        </div>
        {ibge > 0 && (
          <p className="text-sm sm:col-span-2 lg:col-span-5">
            Filtrando pelo município de código IBGE <span className="meta">{ibge}</span>.{" "}
            <button type="button" className="link text-folha" onClick={() => set({ ibge: "" })}>
              Remover
            </button>
          </p>
        )}
      </form>

      {state.status === "error" && (
        <Notice
          kind="error"
          className="mt-6"
          action={
            <button type="button" onClick={retry} className="btn btn-outline h-9 px-3 text-sm">
              <RotateCw className="size-4" aria-hidden /> Tentar de novo
            </button>
          }
        >
          {state.message}
        </Notice>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
        <div className="panel p-4 sm:p-6">
          <BrazilMap title={`Mapa dos focos de calor: ${recorte}, ${hours} horas`}>{data && <FocosGrid focos={visible} />}</BrazilMap>
          {state.status === "loading" && <Notice kind="loading" compact className="mt-3" />}
          {data && (
            <>
              <FocosGridLegend max={maxCell} />
              <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-border pt-4">
                <button
                  type="button"
                  onClick={() => {
                    if (head >= 1) setHead(0);
                    setPlay((p) => !p);
                  }}
                  className="btn btn-outline h-10 px-3 text-sm"
                  aria-label={play ? "Pausar a linha do tempo" : "Reproduzir a linha do tempo"}
                >
                  {play ? <Pause className="size-4" aria-hidden /> : <Play className="size-4" aria-hidden />}
                  {play ? "Pausar" : "Reproduzir"}
                </button>
                <label className="flex min-w-48 flex-1 items-center gap-3">
                  <span className="sr-only">Momento da linha do tempo</span>
                  <input
                    type="range"
                    min={0}
                    max={1000}
                    value={Math.round(head * 1000)}
                    onChange={(e) => {
                      setPlay(false);
                      setHead(Number(e.target.value) / 1000);
                    }}
                    aria-valuetext={fmtDateTimeBr(new Date(headTime))}
                    className="w-full accent-[var(--folha)]"
                  />
                </label>
                <select
                  aria-label="Velocidade"
                  value={speed}
                  onChange={(e) => setSpeed(Number(e.target.value))}
                  className="h-10 rounded-lg border border-input bg-card px-2 text-sm"
                >
                  <option value={1}>1×</option>
                  <option value={3}>3×</option>
                  <option value={6}>6×</option>
                </select>
                <p className="meta w-full text-muted-foreground" aria-live="off">
                  {head >= 1 ? "Janela completa" : `Até ${fmtDateTimeBr(new Date(headTime))}`} · {fmt(visible.length)} focos no mapa
                </p>
              </div>
            </>
          )}
        </div>

        <div className="grid content-start gap-4">
          {state.status === "loading" && (
            <div className="panel grid gap-3 p-5" aria-busy="true">
              <Skeleton className="h-16 w-40" />
              <Skeleton className="h-4 w-64" />
              <Skeleton className="h-24 w-full" />
            </div>
          )}
          {data && (
            <>
              <div className="panel p-5">
                <p className="meta text-muted-foreground">{recorte}</p>
                <p className="mt-2 font-serif text-[clamp(3.4rem,7vw,5rem)] leading-none tabular">{fmt(current.length)}</p>
                <p className="mt-1">focos de calor nas últimas {hours === 168 ? "168 horas (7 dias)" : `${hours} horas`}.</p>
                {sat && hours !== 168 ? (
                  <p className="mt-3 text-sm text-muted-foreground">
                    Mesmo satélite, {hours} horas anteriores: <span className="tabular">{fmt(previous.length)}</span> focos (
                    {change === null ? "variação não calculável" : `${change > 0 ? "+" : ""}${fmtPct(change, 0)}`}).
                  </p>
                ) : (
                  <p className="mt-3 text-sm text-muted-foreground">
                    {hours === 168 ? "A comparação com o período anterior está disponível nas janelas de 24 e 48 horas." : "Escolha um satélite para comparar com o período anterior: somar satélites diferentes conta o mesmo fogo várias vezes."}
                  </p>
                )}
                <dl className="mt-5 grid grid-cols-2 gap-3 border-t border-border pt-4 text-sm">
                  <div>
                    <dt className="meta text-muted-foreground">Última detecção</dt>
                    <dd className="mt-1">{data.latest ? fmtDateTimeBr(new Date(data.latest)) : "não disponível"}</dd>
                    <dd className="meta text-muted-foreground">{data.latest ? fmtUtc(new Date(data.latest)) : ""}</dd>
                  </div>
                  <div>
                    <dt className="meta text-muted-foreground">Consultado</dt>
                    <dd className="mt-1">{fmtDateTimeBr(new Date(data.fetchedAt))}</dd>
                  </div>
                </dl>
                {data.missingDays.length > 0 && (
                  <Notice kind="stale" compact className="mt-4">
                    Não encontramos os arquivos de {data.missingDays.join(", ")}. Esses dias aparecem como lacuna, não como zero.
                  </Notice>
                )}
              </div>

              {byDay.length > 1 && (
                <figure className="panel p-5">
                  <figcaption className="meta text-muted-foreground">Por dia (UTC)</figcaption>
                  <div className="mt-4 flex h-28 items-end gap-1.5" aria-hidden>
                    {byDay.map(([d, n]) => (
                      <div key={d} className="flex flex-1 flex-col items-center gap-1">
                        <div className="w-full rounded-t-sm bg-brasa/80" style={{ height: `${(n / Math.max(...byDay.map((x) => x[1]))) * 100}%` }} />
                        <span className="meta text-[0.58rem] text-muted-foreground">{d.slice(8)}</span>
                      </div>
                    ))}
                  </div>
                  <table className="sr-only">
                    <caption>Focos por dia, em UTC</caption>
                    <tbody>
                      {byDay.map(([d, n]) => (
                        <tr key={d}>
                          <th scope="row">{d}</th>
                          <td>{n}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </figure>
              )}

              <div className="panel grid gap-5 p-5 sm:grid-cols-2">
                <div>
                  <h3 className="meta text-muted-foreground">Por bioma</h3>
                  <ul className="mt-3 grid gap-1.5 text-sm">
                    {byBiome.length === 0 && <li className="text-muted-foreground">Sem registros neste recorte.</li>}
                    {byBiome.map(([b, n]) => (
                      <li key={b} className="flex justify-between gap-2">
                        <button type="button" className="link text-left" onClick={() => set({ bioma: b })}>
                          {b}
                        </button>
                        <span className="tabular">{fmt(n)}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h3 className="meta text-muted-foreground">Por satélite</h3>
                  <ul className="mt-3 grid gap-1.5 text-sm">
                    {satellites.map(([s, n]) => (
                      <li key={s} className="flex justify-between gap-2">
                        <button type="button" className="link text-left" onClick={() => set({ satelite: s })}>
                          {s}
                        </button>
                        <span className="tabular">{fmt(n)}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {data && current.length > 0 && (
        <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
          <section aria-labelledby="municipios" className="panel p-5">
            <h2 id="municipios" className="font-serif text-2xl">
              Municípios com mais detecções
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">Mais focos não significa mais área queimada nem indica responsáveis.</p>
            <ol className="mt-4 grid gap-1.5 text-sm">
              {byMun.map(([k, n]) => {
                const [nome, u, id] = k.split("|");
                return (
                  <li key={k} className="flex justify-between gap-3 border-b border-border/70 pb-1.5">
                    <a className="link" href={`/territorios/meu-territorio/?ibge=${id}`}>
                      {nome.charAt(0) + nome.slice(1).toLowerCase()} · {u}
                    </a>
                    <span className="tabular">{fmt(n)}</span>
                  </li>
                );
              })}
            </ol>
          </section>
          <section aria-labelledby="registros" className="panel overflow-hidden">
            <h2 id="registros" className="px-5 pt-5 font-serif text-2xl">
              Registros mais recentes
            </h2>
            <p className="px-5 text-sm text-muted-foreground">Os 40 mais recentes do recorte. A lista completa está no CSV.</p>
            <div className="mt-3 max-h-[26rem] overflow-auto">
              <table className="w-full text-left text-sm">
                <thead className="meta sticky top-0 bg-card text-muted-foreground">
                  <tr>
                    <th scope="col" className="px-5 py-2 font-normal">Brasília</th>
                    <th scope="col" className="px-2 py-2 font-normal">Município</th>
                    <th scope="col" className="px-2 py-2 font-normal">Bioma</th>
                    <th scope="col" className="px-2 py-2 font-normal">Satélite</th>
                    <th scope="col" className="px-5 py-2 text-right font-normal">FRP (MW)</th>
                  </tr>
                </thead>
                <tbody>
                  {current.slice(0, 40).map((f, i) => (
                    <tr key={`${f.t}-${f.lat}-${f.lon}-${i}`} className="border-t border-border/70">
                      <td className="px-5 py-2 whitespace-nowrap tabular">{brTime.format(new Date(f.t))}</td>
                      <td className="px-2 py-2">
                        {f.municipio.charAt(0) + f.municipio.slice(1).toLowerCase()} · {f.uf}
                      </td>
                      <td className="px-2 py-2">{f.bioma || "—"}</td>
                      <td className="px-2 py-2 whitespace-nowrap">{f.sat}</td>
                      <td className="px-5 py-2 text-right tabular">{f.frp === null ? "—" : fmt(f.frp)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      <SourceLine
        className="mt-6"
        sourceId="inpe-queimadas"
        period={`últimas ${hours} h, horário de detecção em UTC convertido para Brasília`}
        extra="coordenadas no CSV com 4 casas, como publicadas pelo INPE"
      />
    </div>
  );
}
