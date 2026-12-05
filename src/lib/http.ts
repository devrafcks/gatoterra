/**
 * Small fetch layer shared by every adapter: timeout, abort, bounded retry
 * with backoff, an in-memory cache and typed errors that let the UI explain
 * what went wrong instead of showing a generic failure.
 */

export type SourceErrorKind = "timeout" | "rate-limit" | "coverage" | "format" | "network" | "aborted";

export class SourceError extends Error {
  kind: SourceErrorKind;
  status?: number;
  /** Seconds the source asked us to wait (Retry-After), when it said. */
  retryAfter?: number;
  constructor(kind: SourceErrorKind, message: string, status?: number, retryAfter?: number) {
    super(message);
    this.name = "SourceError";
    this.kind = kind;
    this.status = status;
    this.retryAfter = retryAfter;
  }
}

export interface Provenance {
  source: string;
  url: string;
  fetchedAt: string;
  observedAt?: string;
  warnings: string[];
}

interface FetchOptions {
  signal?: AbortSignal;
  timeoutMs?: number;
  retries?: number;
  cache?: boolean;
  init?: RequestInit;
}

const memory = new Map<string, { at: number; value: unknown }>();
const TTL = 10 * 60 * 1000;

/** Longest Retry-After we are willing to sit through before giving up. */
const MAX_RETRY_AFTER_S = 8;

function wait(ms: number, signal?: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    if (signal?.aborted) return reject(new SourceError("aborted", "Consulta cancelada."));
    const onAbort = () => {
      clearTimeout(t);
      reject(new SourceError("aborted", "Consulta cancelada."));
    };
    const t = setTimeout(() => {
      signal?.removeEventListener("abort", onAbort);
      resolve();
    }, ms);
    signal?.addEventListener("abort", onAbort, { once: true });
  });
}

/** Retry-After is either delay-seconds or an HTTP date. */
function retryAfterSeconds(res: Response) {
  const raw = res.headers.get("retry-after");
  if (!raw) return undefined;
  const n = Number(raw);
  if (Number.isFinite(n)) return Math.max(0, n);
  const at = Date.parse(raw);
  return Number.isNaN(at) ? undefined : Math.max(0, (at - Date.now()) / 1000);
}

/** Worth asking again: the network, a timeout, a 5xx, 408, or a short 429. */
function retryable(err: unknown) {
  if (!(err instanceof SourceError)) return true;
  if (err.kind === "timeout") return true;
  if (err.kind === "rate-limit") return err.retryAfter !== undefined && err.retryAfter <= MAX_RETRY_AFTER_S;
  if (err.kind !== "network") return false;
  return err.status === undefined || err.status === 408 || err.status >= 500;
}

async function once(url: string, opts: FetchOptions, parse: "json" | "text") {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort("timeout"), opts.timeoutMs ?? 15000);
  const onAbort = () => controller.abort("aborted");
  opts.signal?.addEventListener("abort", onAbort);
  try {
    const res = await fetch(url, { ...opts.init, signal: controller.signal });
    if (res.status === 429 || (res.status === 503 && res.headers.has("retry-after")))
      throw new SourceError("rate-limit", "A fonte pediu uma pausa nas consultas.", res.status, retryAfterSeconds(res));
    if (res.status === 404) throw new SourceError("coverage", "A fonte não tem registros para esta consulta.", 404);
    if (!res.ok) throw new SourceError("network", `A fonte respondeu com erro ${res.status}.`, res.status);
    try {
      return parse === "json" ? await res.json() : await res.text();
    } catch {
      throw new SourceError("format", "A resposta da fonte veio em um formato inesperado.");
    }
  } catch (err) {
    if (err instanceof SourceError) throw err;
    if (controller.signal.aborted) {
      if (opts.signal?.aborted) throw new SourceError("aborted", "Consulta cancelada.");
      throw new SourceError("timeout", "A fonte demorou demais para responder.");
    }
    throw new SourceError("network", "Não foi possível alcançar a fonte.");
  } finally {
    clearTimeout(timeout);
    opts.signal?.removeEventListener("abort", onAbort);
  }
}

async function request<T>(url: string, opts: FetchOptions, parse: "json" | "text"): Promise<T> {
  const useCache = opts.cache ?? true;
  const hit = useCache ? memory.get(url) : undefined;
  if (hit && Date.now() - hit.at < TTL) return hit.value as T;

  const retries = opts.retries ?? 1;
  let lastError: unknown;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const value = (await once(url, opts, parse)) as T;
      if (useCache) memory.set(url, { at: Date.now(), value });
      return value;
    } catch (err) {
      lastError = err;
      if (attempt >= retries || !retryable(err)) break;
      const asked = err instanceof SourceError ? err.retryAfter : undefined;
      await wait(asked !== undefined ? asked * 1000 + 200 : 600 * 2 ** attempt + Math.random() * 300, opts.signal);
    }
  }
  throw lastError;
}

export function fetchJSON<T>(url: string, opts: FetchOptions = {}) {
  return request<T>(url, opts, "json");
}

export function fetchText(url: string, opts: FetchOptions = {}) {
  return request<string>(url, opts, "text");
}

export function provenance(source: string, url: string, extra: Partial<Provenance> = {}): Provenance {
  return { source, url, fetchedAt: new Date().toISOString(), warnings: [], ...extra };
}

export function errorMessage(err: unknown) {
  if (err instanceof SourceError) {
    switch (err.kind) {
      case "timeout":
        return "A fonte demorou demais para responder. Tente novamente em instantes.";
      case "rate-limit": {
        const s = err.retryAfter;
        if (s && s >= 90) return `A fonte pediu uma pausa de cerca de ${Math.ceil(s / 60)} minutos. Tente novamente depois.`;
        return "A fonte pediu uma pausa. Espere alguns segundos e tente novamente.";
      }
      case "coverage":
        return "Nenhum registro disponível neste recorte. Isso não confirma ausência do fenômeno.";
      case "format":
        return "A fonte respondeu em um formato que não conseguimos ler. Tente novamente mais tarde.";
      case "aborted":
        return "Consulta cancelada.";
      default:
        return "Não conseguimos consultar esta fonte. Tente novamente em instantes.";
    }
  }
  return "Não conseguimos consultar esta fonte. Tente novamente em instantes.";
}

export function qs(params: Record<string, string | number | boolean | undefined | null>) {
  const s = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== null && v !== "") s.set(k, String(v));
  return s.toString();
}
