"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { ChevronsLeftRight } from "lucide-react";
import { pairImage, type LandscapePair } from "@/content/pairs";
import { fmtDate } from "@/lib/format";
import { cn } from "@/lib/utils";

/**
 * Two dates, one frame. The divider is a native range input (keyboard, touch
 * and screen readers for free) laid over the images; dragging anywhere on the
 * frame moves it too. Both images share box, scale and sensor.
 */
export function BeforeAfter({ pair, className, priority }: { pair: LandscapePair; className?: string; priority?: boolean }) {
  const [pos, setPos] = useState(50);
  const frame = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);

  const fromPointer = (clientX: number) => {
    const r = frame.current?.getBoundingClientRect();
    if (!r) return;
    setPos(Math.min(100, Math.max(0, ((clientX - r.left) / r.width) * 100)));
  };

  return (
    <figure className={cn("relative", className)}>
      <div
        ref={frame}
        className="relative aspect-[4/3] touch-pan-y overflow-hidden rounded-[1.1rem] bg-floresta-2 select-none"
        onPointerDown={(e) => {
          dragging.current = true;
          (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
          fromPointer(e.clientX);
        }}
        onPointerMove={(e) => dragging.current && fromPointer(e.clientX)}
        onPointerUp={() => (dragging.current = false)}
        onPointerCancel={() => (dragging.current = false)}
      >
        <Image
          src={pairImage(pair.slug, "after")}
          alt={`${pair.place} em ${fmtDate(pair.after)}, imagem de satélite`}
          fill
          sizes="(min-width: 1024px) 50vw, 100vw"
          className="object-cover"
          priority={priority}
          draggable={false}
        />
        <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
          <Image
            src={pairImage(pair.slug, "before")}
            alt={`${pair.place} em ${fmtDate(pair.before)}, imagem de satélite`}
            fill
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-cover"
            priority={priority}
            draggable={false}
          />
        </div>
        <span className="meta pointer-events-none absolute bottom-3 left-3 rounded-full bg-floresta-2/80 px-2.5 py-1 text-papel backdrop-blur-sm">
          {pair.before.slice(0, 4)}
        </span>
        <span className="meta pointer-events-none absolute right-3 bottom-3 rounded-full bg-floresta-2/80 px-2.5 py-1 text-papel backdrop-blur-sm">
          {pair.after.slice(0, 4)}
        </span>
        <div className="pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-papel shadow-[0_0_0_1px_rgb(26_44_30/0.35)]" style={{ left: `${pos}%` }}>
          <span className="absolute top-1/2 left-1/2 grid size-10 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-papel text-floresta shadow-md">
            <ChevronsLeftRight className="size-5" aria-hidden />
          </span>
        </div>
        <input
          type="range"
          min={0}
          max={100}
          step={1}
          value={Math.round(pos)}
          onChange={(e) => setPos(Number(e.target.value))}
          aria-label={`Divisor entre ${fmtDate(pair.before)} e ${fmtDate(pair.after)}`}
          aria-valuetext={`${Math.round(pos)}% da imagem de ${pair.before.slice(0, 4)} visível`}
          className="peer absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
        />
        <div className="pointer-events-none absolute inset-0 rounded-[1.1rem] ring-folha ring-offset-2 peer-focus-visible:ring-2" />
      </div>
    </figure>
  );
}
