import { Guardian } from "@/components/mascot/guardian";
import { cn } from "@/lib/utils";

type Kind = "loading" | "empty" | "error" | "stale" | "info";

const DEFAULTS: Record<Kind, string> = {
  loading: "Estamos consultando os registros deste território…",
  empty: "Nenhum registro disponível neste recorte. Isso não confirma ausência do fenômeno.",
  error: "Não conseguimos consultar esta fonte. Tente novamente em instantes.",
  stale: "A última atualização disponível é antiga. O mapa não representa a situação de agora.",
  info: "",
};

/** One voice for every state: the guardian, a sentence, and what to do next. */
export function Notice({ kind, children, action, className, compact }: { kind: Kind; children?: React.ReactNode; action?: React.ReactNode; className?: string; compact?: boolean }) {
  return (
    <div
      role={kind === "error" ? "alert" : "status"}
      aria-live="polite"
      className={cn(
        "flex items-center gap-4 rounded-xl border p-4",
        kind === "error" || kind === "stale" ? "border-brasa/30 bg-brasa-soft/50" : "border-border bg-card",
        className,
      )}
    >
      {!compact && <Guardian mood={kind === "loading" ? "looking" : kind === "error" ? "quiet" : "idle"} pixels={kind === "loading"} className="size-14 shrink-0" />}
      <div className="min-w-0 flex-1">
        <p className="leading-snug">{children ?? DEFAULTS[kind]}</p>
        {action && <div className="mt-2">{action}</div>}
      </div>
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden className={cn("animate-pulse rounded-md bg-muted", className)} />;
}
