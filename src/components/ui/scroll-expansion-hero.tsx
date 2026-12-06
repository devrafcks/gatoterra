"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { ChevronsDown } from "lucide-react";

interface ScrollExpandMediaProps {
  mediaType?: "video" | "image";
  mediaSrc: string;
  posterSrc?: string;
  bgImageSrc: string;
  /** Two halves of the headline; they slide apart as the media opens. */
  titleStart: string;
  titleEnd: string;
  /** Small line above the media (left drift). */
  kicker?: string;
  /** Hint under the media (right drift). */
  scrollHint?: string;
  /** Shown over the opened media once it fills the frame. */
  overlay?: ReactNode;
  /** Revealed below once the media is fully open. */
  children?: ReactNode;
}

const clamp = (v: number) => Math.min(Math.max(v, 0), 1);

/**
 * Scroll-to-expand opening: a small window of footage in the middle of a
 * still landscape grows to fill the screen as you scroll, while the
 * headline parts to let it through. Page scrolling is held until it opens.
 *
 * Accessible by design: arrow keys, Page Down, Space and End open it too; a
 * "Pular abertura" button opens it at once; with reduced motion it starts
 * open, so nobody is ever trapped at the top of the page.
 */
export default function ScrollExpandMedia({
  mediaType = "video",
  mediaSrc,
  posterSrc,
  bgImageSrc,
  titleStart,
  titleEnd,
  kicker,
  scrollHint,
  overlay,
  children,
}: ScrollExpandMediaProps) {
  const [progress, setProgress] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const [mobile, setMobile] = useState(false);
  const touchY = useRef(0);
  const progressRef = useRef(0);
  const expandedRef = useRef(false);

  const commit = (p: number) => {
    const v = clamp(p);
    progressRef.current = v;
    setProgress(v);
    if (v >= 1) {
      expandedRef.current = true;
      setExpanded(true);
    }
  };

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const onResize = () => setMobile(window.innerWidth < 768);
    const raf = requestAnimationFrame(() => {
      onResize();
      if (reduced) {
        progressRef.current = 1;
        expandedRef.current = true;
        setProgress(1);
        setExpanded(true);
      }
    });
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  useEffect(() => {
    const step = (delta: number) => {
      const v = clamp(progressRef.current + delta);
      progressRef.current = v;
      setProgress(v);
      if (v >= 1) {
        expandedRef.current = true;
        setExpanded(true);
      }
    };
    const collapse = () => {
      expandedRef.current = false;
      setExpanded(false);
    };

    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey) return;
      if (expandedRef.current) {
        if (e.deltaY < 0 && window.scrollY <= 5) {
          collapse();
          e.preventDefault();
        }
        return;
      }
      e.preventDefault();
      step(e.deltaY * 0.0016);
    };
    const onTouchStart = (e: TouchEvent) => {
      touchY.current = e.touches[0].clientY;
    };
    const onTouchMove = (e: TouchEvent) => {
      if (!touchY.current) return;
      const y = e.touches[0].clientY;
      const d = touchY.current - y;
      if (expandedRef.current) {
        if (d < -20 && window.scrollY <= 5) {
          collapse();
          e.preventDefault();
        }
        return;
      }
      e.preventDefault();
      step(d * (d < 0 ? 0.01 : 0.008));
      touchY.current = y;
    };
    const onTouchEnd = () => {
      touchY.current = 0;
    };
    const onKey = (e: KeyboardEvent) => {
      if (expandedRef.current) return;
      const t = e.target as HTMLElement | null;
      if (t && t.closest("input, textarea, select, [contenteditable]")) return;
      const k = e.key;
      if (k === "ArrowDown" || k === "PageDown" || k === " ") {
        e.preventDefault();
        step(k === "ArrowDown" ? 0.12 : 0.34);
      } else if (k === "End") {
        e.preventDefault();
        step(1);
      }
    };
    const onScroll = () => {
      if (!expandedRef.current && window.scrollY > 0) window.scrollTo(0, 0);
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("touchend", onTouchEnd);
    window.addEventListener("keydown", onKey);
    window.addEventListener("scroll", onScroll);
    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  // The window grows from a small card to the whole opening, edge to edge.
  const ease = 1 - Math.pow(1 - progress, 2);
  const w = `calc(${mobile ? 260 : 320}px + (100% - ${mobile ? 260 : 320}px) * ${ease})`;
  const h = `calc(${mobile ? 340 : 420}px + (100% - ${mobile ? 340 : 420}px) * ${ease})`;
  const radius = 22 * (1 - ease);
  // The headline parts quickly, in the first third of the scroll.
  const drift = Math.min(progress * 3, 1) * (mobile ? 120 : 100);
  const showContent = expanded;

  return (
    <div className="overflow-x-hidden rounded-[inherit]">
      <section aria-labelledby="hero" className="relative isolate flex min-h-[calc(100dvh-5.5rem)] flex-col items-center overflow-hidden rounded-[inherit] bg-floresta-2">
        <motion.div className="absolute inset-0 z-0" initial={{ opacity: 0 }} animate={{ opacity: 1 - progress }} transition={{ duration: 0.1 }}>
          <Image src={bgImageSrc} alt="" fill priority sizes="100vw" className="object-cover object-center" />
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgb(10_22_14/0.35),rgb(10_22_14/0.15)_45%,rgb(10_22_14/0.55))]" />
        </motion.div>
        
        <div className="relative z-10 flex h-[calc(100dvh-5.5rem)] w-full flex-col items-center justify-center">
          <div
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 overflow-hidden"
            style={{ width: w, height: h, borderRadius: radius, boxShadow: progress < 1 ? "0 30px 80px -20px rgb(5 14 8 / 0.55)" : "none" }}
          >
            {mediaType === "video" ? (
              <video
                src={mediaSrc}
                poster={posterSrc}
                autoPlay
                muted
                loop
                playsInline
                preload="metadata"
                aria-hidden
                className="size-full object-cover"
                disablePictureInPicture
                disableRemotePlayback
              />
            ) : (
              <Image src={mediaSrc} alt="" fill sizes="100vw" className="object-cover" />
            )}
            <motion.div className="absolute inset-0 bg-floresta-2" initial={{ opacity: 0.5 }} animate={{ opacity: 0.4 - progress * 0.3 }} transition={{ duration: 0.2 }} />
            {overlay && (
              <motion.div className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: showContent ? 1 : 0 }} transition={{ duration: 0.6 }} aria-hidden={!showContent}>
                {overlay}
              </motion.div>
            )}
          </div>

          <div className="pointer-events-none relative z-10 flex flex-col items-center gap-1 px-4 text-center text-papel">
            {kicker && (
              <p className="meta mb-4 rounded-full bg-floresta-2/70 px-3 py-1.5 text-broto backdrop-blur-sm" style={{ transform: `translateX(-${drift}vw)` }}>
                {kicker}
              </p>
            )}
            <h1 id="hero" className="display text-[clamp(3.6rem,11vw,9.5rem)] [text-shadow:0_4px_40px_rgb(5_14_8/0.45)]">
              <span className="block" style={{ transform: `translateX(-${drift}vw)` }}>
                {titleStart}
              </span>
              <span className="accent block text-broto" style={{ transform: `translateX(${drift}vw)` }}>
                {titleEnd}
              </span>
            </h1>
            {scrollHint && (
              <p className="mt-4 flex items-center gap-2 text-sm font-medium text-papel/90" style={{ transform: `translateX(${drift}vw)` }}>
                <ChevronsDown className="size-4 motion-safe:animate-bounce" aria-hidden /> {scrollHint}
              </p>
            )}
          </div>

          {!expanded && (
            <button
              type="button"
              onClick={() => commit(1)}
              className="absolute top-4 right-4 z-20 rounded-full bg-papel/90 px-4 py-2 text-sm font-medium text-floresta backdrop-blur hover:bg-papel sm:top-6 sm:right-6"
            >
              Pular abertura
            </button>
          )}
        </div>
      </section>

      {children && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: showContent ? 1 : 0 }} transition={{ duration: 0.7 }}>
          {children}
        </motion.div>
      )}
    </div>
  );
}
