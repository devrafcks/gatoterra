import type { DomainSlug } from "@/content/modules";
import { cn } from "@/lib/utils";

/**
 * One pixel-drawn glyph per domain, on an 8 × 8 grid: the pixel motif of the
 * brand used as iconography. Decorative.
 */
const GLYPHS: Record<DomainSlug, string[]> = {
  // A flame.
  monitor: ["...#....", "...##...", "..###...", "..####..", ".#####..", ".######.", ".######.", "..####.."],
  // A leaf turning to pixels.
  memoria: ["......##", "....####", "...#####", "..####.#", ".####.#.", ".###.#..", "#.#.....", "#......."],
  // A pin over a grid.
  territorios: ["..####..", ".##..##.", ".##..##.", "..####..", "...##...", "#..##..#", "........", "#.#..#.#"],
  // A sprout.
  vida: ["....##..", "...####.", "##..##..", "###.#...", ".####...", "...#....", "...#....", ".#####.."],
  // A magnifier.
  ciencia: [".####...", "#....#..", "#....#..", "#....#..", ".####...", ".....#..", "......#.", ".......#"],
};

export function DomainGlyph({ domain, className }: { domain: DomainSlug; className?: string }) {
  const rows = GLYPHS[domain];
  return (
    <svg viewBox="0 0 8 8" className={cn("shrink-0", className)} aria-hidden shapeRendering="crispEdges">
      {rows.flatMap((row, y) =>
        [...row].map((c, x) => (c === "#" ? <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill="currentColor" /> : null)),
      )}
    </svg>
  );
}
