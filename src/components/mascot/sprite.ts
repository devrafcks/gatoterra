/**
 * The Gatoterra guardian: the same cat silhouette as Gatlas and Gatélite,
 * in forest greens, with a sprout on its head and a few pixels drifting off
 * the tail. The pixels stand for a changing landscape; they are never data.
 *
 * Plain SVG markup, no imports, so Node can load it to render the favicon,
 * icons and Open Graph cards (scripts/generate-assets.mjs).
 * viewBox 0 0 120 120; the cat sits on y = 112.
 */

export type GuardianMood = "idle" | "looking" | "happy" | "quiet";

export interface GuardianOptions {
  mood?: GuardianMood;
  /** Static output for files: no CSS classes. */
  still?: boolean;
  /** Paper contour, for dark grounds. */
  outline?: boolean;
  /** Draw the pixel trail. */
  pixels?: boolean;
}

export const TERRA = {
  papel: "#F2F3E9",
  card: "#FAFBF4",
  folha: "#365B3E",
  musgo: "#78936C",
  floresta: "#263E2B",
  floresta2: "#1A2C1E",
  broto: "#8FBF6A",
  brotoDark: "#5E9446",
  brasa: "#A44D32",
  nose: "#E2B567",
  inner: "#B98262",
};

function eyes(mood: GuardianMood, still: boolean) {
  if (mood === "happy") {
    return `<g fill="none" stroke="${TERRA.papel}" stroke-width="2.6" stroke-linecap="round">
      <path d="M44.5 53.5 Q50 46.5 55.5 53.5"/><path d="M64.5 53.5 Q70 46.5 75.5 53.5"/></g>`;
  }
  const blink = still ? "" : ` class="terra-eyes"`;
  const look = mood === "looking" ? 1.8 : 0.6;
  const dy = mood === "quiet" ? 1.4 : 0;
  const pupils = `<circle cx="${50 + look}" cy="${52.6 + dy}" r="3.3" fill="${TERRA.floresta2}"/>
      <circle cx="${70 + look}" cy="${52.6 + dy}" r="3.3" fill="${TERRA.floresta2}"/>
      <circle cx="${51.4 + look}" cy="${51.3 + dy}" r="1.1" fill="#fff"/>
      <circle cx="${71.4 + look}" cy="${51.3 + dy}" r="1.1" fill="#fff"/>`;
  const lids =
    mood === "quiet"
      ? `<path d="M43.4 49 Q50 46.8 56.6 49 L56.6 46 L43.4 46 Z M63.4 49 Q70 46.8 76.6 49 L76.6 46 L63.4 46 Z" fill="${TERRA.floresta}"/>`
      : "";
  return `<g${blink}><circle cx="50" cy="52" r="6.6" fill="${TERRA.papel}"/><circle cx="70" cy="52" r="6.6" fill="${TERRA.papel}"/>${pupils}</g>${lids}`;
}

function face() {
  return `<path d="M57.4 59.6 L62.6 59.6 L60 62.8 Z" fill="${TERRA.nose}" stroke="${TERRA.nose}" stroke-width="1" stroke-linejoin="round"/>
    <path d="M60 63 Q57.5 66.4 54.8 64.8 M60 63 Q62.5 66.4 65.2 64.8" fill="none" stroke="${TERRA.papel}" stroke-width="1.4" stroke-linecap="round"/>
    <g stroke="${TERRA.papel}" stroke-width="1.1" stroke-linecap="round" opacity="0.7">
      <path d="M44 61.5 L30 59"/><path d="M44 64.5 L31 66.5"/><path d="M76 61.5 L90 59"/><path d="M76 64.5 L89 66.5"/>
    </g>`;
}

function sprout() {
  return `<path d="M60 31 C 60 24, 62 18, 66 12" fill="none" stroke="${TERRA.brotoDark}" stroke-width="1.9" stroke-linecap="round"/>
    <path d="M66 12 C 74 10, 78 16, 72 21 C 68 20, 65 17, 66 12 Z" fill="${TERRA.broto}"/>
    <path d="M61.5 21 C 54 17, 50 22, 54 26 C 58 26, 61 24, 61.5 21 Z" fill="${TERRA.broto}"/>`;
}

/** A small pixel cloud breaking away from the tail tip. */
function pixelTrail(still: boolean) {
  const cells: [number, number, number, string, number][] = [
    [104, 74, 4, TERRA.broto, 0],
    [110, 68, 3.4, TERRA.musgo, 0.6],
    [100, 66, 3, TERRA.broto, 1.3],
    [114, 60, 2.6, TERRA.musgo, 2],
    [107, 58, 2.2, TERRA.broto, 2.8],
  ];
  return cells
    .map(([x, y, s, fill, delay]) => {
      const cls = still ? "" : ` class="terra-pixel" style="--delay:${delay}s;--dx:${(x - 100) / 2}px;--dy:-${6 + s}px"`;
      return `<rect x="${x}" y="${y}" width="${s}" height="${s}" fill="${fill}"${cls}/>`;
    })
    .join("");
}

export function guardianMarkup(opts: GuardianOptions = {}) {
  const { mood = "idle", still = false, outline = false, pixels = true } = opts;
  const body = TERRA.floresta;
  const belly = TERRA.folha;
  const stroke = outline ? `stroke="${TERRA.papel}" stroke-width="2.4" stroke-linejoin="round"` : "";
  const breathe = still ? "" : ` class="terra-body"`;
  return `
  <g${breathe}>
    <path d="M88 106 C 106 104, 110 86, 98 80" fill="none" stroke="${outline ? TERRA.papel : body}" stroke-width="${outline ? 11 : 7}" stroke-linecap="round"/>
    ${outline ? `<path d="M88 106 C 106 104, 110 86, 98 80" fill="none" stroke="${body}" stroke-width="7" stroke-linecap="round"/>` : ""}
    <path d="M30 112 C 27 91, 37 70, 60 68 C 83 70, 93 91, 90 112 Z" fill="${body}" ${stroke}/>
    <ellipse cx="60" cy="97" rx="14" ry="13" fill="${belly}"/>
    <ellipse cx="49" cy="111" rx="7.5" ry="4" fill="${belly}" ${stroke}/>
    <ellipse cx="71" cy="111" rx="7.5" ry="4" fill="${belly}" ${stroke}/>
    <path d="M37.5 41 L35.5 17.5 L54 32 Z" fill="${body}" stroke="${outline ? TERRA.papel : body}" stroke-width="${outline ? 2.4 : 2}" stroke-linejoin="round"/>
    <path d="M82.5 41 L84.5 17.5 L66 32 Z" fill="${body}" stroke="${outline ? TERRA.papel : body}" stroke-width="${outline ? 2.4 : 2}" stroke-linejoin="round"/>
    <path d="M40.5 34.5 L39.8 24.5 L48.5 31.5 Z" fill="${TERRA.inner}"/>
    <path d="M79.5 34.5 L80.2 24.5 L71.5 31.5 Z" fill="${TERRA.inner}"/>
    <ellipse cx="60" cy="52" rx="26.5" ry="23" fill="${body}" ${stroke}/>
    ${eyes(mood, still)}
    ${face()}
    ${sprout()}
  </g>
  ${pixels ? pixelTrail(still) : ""}`;
}

export function guardianSvg(opts: GuardianOptions = {}, size = 120) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="${size}" height="${size}">${guardianMarkup({ ...opts, still: true })}</svg>`;
}

export interface MarkOptions {
  /** Night-green rounded tile. Off: the figure alone, on a ground you supply. */
  background?: boolean;
  /** Figure colour. */
  ink?: string;
  /** Colour cut out of the figure (eyes, contour lines): the ground behind it. */
  cut?: string;
  /** Tile corner radius; 0 for full-bleed platform icons. */
  radius?: number;
  /** Unique clip id when several marks share one document. */
  id?: string;
}

/**
 * The Gatolab family mark, Gatoterra edition: a seated cat whose lower body is
 * a small Earth drawn as terrain contour lines, with a sprout on its head.
 * Gatélite fills the sphere with scan lines, Gatlas with a graticule.
 * Drawn on a 120 grid and placed into the 64 tile.
 */
export function markFigure({ ink = TERRA.floresta, cut = TERRA.papel, leaf = TERRA.brotoDark, id = "tm" } = {}) {
  return `<defs><clipPath id="${id}s"><circle cx="60" cy="86" r="27"/></clipPath></defs>
  <circle cx="60" cy="86" r="27" fill="${ink}"/>
  <g clip-path="url(#${id}s)" fill="none" stroke="${cut}" stroke-width="2.6" stroke-linecap="round">
    <path d="M28 71 C40 65 50 73 60 69 C70 65 80 71 92 67"/>
    <path d="M28 80 C40 74 52 83 62 78 C72 73 82 80 92 76"/>
    <path d="M28 89 C42 83 52 92 64 87 C74 83 84 89 92 86"/>
    <path d="M28 98 C40 93 54 101 64 96 C76 91 84 98 92 95"/>
    <path d="M28 107 C42 102 54 109 66 105 C76 101 84 106 92 104"/>
  </g>
  <path d="M46.5 28 L43.5 7.5 L57.5 18.5 Z M73.5 28 L76.5 7.5 L62.5 18.5 Z" fill="${ink}" stroke="${ink}" stroke-width="2" stroke-linejoin="round"/>
  <ellipse cx="60" cy="31" rx="14.5" ry="13" fill="${ink}"/>
  <circle cx="54.2" cy="31" r="2.7" fill="${cut}"/><circle cx="65.8" cy="31" r="2.7" fill="${cut}"/>
  <path d="M45.5 66 C44.5 53 50 46.5 60 46.5 C70 46.5 75.5 53 74.5 66 Z" fill="${ink}"/>
  <path d="M84 101 C98 100 105 89 102 78 C100.5 71.5 93.5 71 94 77" fill="none" stroke="${ink}" stroke-width="5.4" stroke-linecap="round"/>
  <path d="M60 18.5 V9" stroke="${leaf}" stroke-width="2.4" stroke-linecap="round"/>
  <path d="M60 10 C61 4.5 66.5 2.2 71 3.6 C69 8.6 64.5 11.3 60 10Z" fill="${leaf}"/>
  <path d="M60 12.2 C59 7.6 54 5.8 50 7.2 C51.8 11.3 56 13.4 60 12.2Z" fill="${leaf}"/>`;
}

export function markMarkup({ background = true, ink, cut, radius = 14, id = "tm" }: MarkOptions = {}) {
  if (!background) {
    return `<g transform="translate(3 3) scale(0.48)">${markFigure({ ink: ink ?? TERRA.floresta, cut: cut ?? TERRA.papel, id })}</g>`;
  }
  return `<rect width="64" height="64" rx="${radius}" fill="${TERRA.floresta}"/>
  <g transform="translate(3 3) scale(0.48)">${markFigure({ ink: ink ?? TERRA.papel, cut: cut ?? TERRA.floresta, leaf: TERRA.broto, id })}</g>`;
}

export function markSvg(opts: MarkOptions = {}, size = 64) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="${size}" height="${size}">${markMarkup(opts)}</svg>`;
}
