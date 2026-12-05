import { cn } from "@/lib/utils";

/**
 * The pixelated leaf: a leaf drawn on a grid whose right edge breaks into
 * loose pixels. The brand's mark for remote sensing and vegetation loss.
 * An illustration, never a measurement.
 */
const LEAF = [
  "..........######....",
  ".......##########...",
  ".....#############..",
  "....##############.#",
  "...#############.#..",
  "..#######.#####.#..#",
  "..######.#####.#....",
  ".######.#####.#..#..",
  ".#####.####.#.......",
  "#####.###.#.#..#....",
  "####.##.#.#.........",
  "###.#.#.....#.......",
  "##.#..#.............",
  "#.#.................",
  "#...................",
];

export function PixelLeaf({ className, tone = "folha" }: { className?: string; tone?: "folha" | "broto" | "papel" }) {
  const fill = tone === "broto" ? "var(--broto)" : tone === "papel" ? "var(--papel)" : "var(--folha)";
  return (
    <svg viewBox="0 0 20 15" className={cn("shrink-0", className)} aria-hidden shapeRendering="crispEdges">
      {LEAF.flatMap((row, y) =>
        [...row].map((c, x) =>
          c === "#" ? <rect key={`${x}-${y}`} x={x + 0.06} y={y + 0.06} width={0.88} height={0.88} fill={fill} opacity={x > 12 ? 0.55 : 1} /> : null,
        ),
      )}
    </svg>
  );
}
