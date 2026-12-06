import Link from "next/link";
import { TerraMark } from "@/components/mascot/guardian";
import { cn } from "@/lib/utils";

export function Wordmark({ className, onDark }: { className?: string; onDark?: boolean }) {
  return (
    <Link href="/" aria-label="Gatoterra, página inicial" className={cn("group inline-flex items-center gap-2 rounded-lg outline-offset-4", className)}>
      <TerraMark className="size-9 shrink-0 transition-transform duration-500 ease-(--ease-out-expo) group-hover:-rotate-6" />
      <span className={cn("display text-[1.85rem] leading-none", onDark ? "text-papel" : "text-floresta")}>
        gato<span className={cn("accent", onDark ? "text-broto" : "text-folha")}>terra</span>
      </span>
    </Link>
  );
}
