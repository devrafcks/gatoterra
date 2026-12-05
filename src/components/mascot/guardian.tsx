import { useId } from "react";
import { cn } from "@/lib/utils";
import { guardianMarkup, markMarkup, type GuardianMood } from "./sprite";

interface GuardianProps {
  mood?: GuardianMood;
  outline?: boolean;
  pixels?: boolean;
  /** Accessible description. Omit when the drawing is decorative. */
  label?: string;
  className?: string;
}

/** The Gatoterra guardian. An illustration, never a map or a measurement. */
export function Guardian({ mood = "idle", outline, pixels = true, label, className }: GuardianProps) {
  return (
    <svg
      viewBox="0 0 120 120"
      className={cn("terra-mascot overflow-visible", className)}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      dangerouslySetInnerHTML={{ __html: guardianMarkup({ mood, outline, pixels }) }}
    />
  );
}

export function TerraMark({ className, background = true }: { className?: string; background?: boolean }) {
  const id = `tm${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  return <svg viewBox="0 0 64 64" aria-hidden className={className} dangerouslySetInnerHTML={{ __html: markMarkup({ background, id }) }} />;
}
