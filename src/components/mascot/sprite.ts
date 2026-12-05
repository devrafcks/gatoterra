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

/** Simplified head with sprout and one pixel: legible down to 16 px. */
export interface MarkOptions {
  /** Night-green tile with the ridge. Off: head and sprout only, on a ground you supply. */
  background?: boolean;
  /** Head colour when there is no tile. */
  ink?: string;
  /** Tile corner radius; 0 for full-bleed platform icons. */
  radius?: number;
  /** Unique clip id when several marks share one document. */
  id?: string;
}

/**
 * The mark: the guardian's head with a two-leaf sprout, rising over a green
 * ridge on a night-green tile. Round eyes with a catchlight keep it friendly
 * and legible down to 16 px.
 */
export function markMarkup({ background = true, ink, radius = 15, id = "tm" }: MarkOptions = {}) {
  const head = ink ?? (background ? TERRA.papel : TERRA.floresta);
  const eye = head === TERRA.papel ? TERRA.floresta : TERRA.papel;
  const figure = `
  <path d="M32 24 V15" stroke="${TERRA.broto}" stroke-width="2.4" stroke-linecap="round"/>
  <path d="M32 15.5 C33 9.5 38.5 7 43.5 8.5 C41.5 14 36.5 17 32 15.5Z" fill="${TERRA.broto}"/>
  <path d="M32 17.5 C31 12.5 26 10.5 21.5 12 C23.5 16.5 28 18.8 32 17.5Z" fill="${TERRA.broto}"/>
  <path d="M15.5 34 L14.5 14.5 L27 23.5 Z M48.5 34 L49.5 14.5 L37 23.5 Z" fill="${head}" stroke="${head}" stroke-width="2.6" stroke-linejoin="round"/>
  <ellipse cx="32" cy="37.5" rx="18" ry="15.5" fill="${head}"/>
  <circle cx="25.4" cy="37" r="3.5" fill="${eye}"/><circle cx="38.6" cy="37" r="3.5" fill="${eye}"/>
  <circle cx="26.5" cy="35.8" r="1.05" fill="${head}"/><circle cx="39.7" cy="35.8" r="1.05" fill="${head}"/>
  <path d="M30.2 42.6 L33.8 42.6 L32 44.8 Z" fill="${TERRA.nose}" stroke="${TERRA.nose}" stroke-width=".8" stroke-linejoin="round"/>`;
  if (!background) return figure;
  return `<defs><clipPath id="${id}"><rect width="64" height="64" rx="${radius}"/></clipPath></defs>
  <g clip-path="url(#${id})">
  <rect width="64" height="64" fill="${TERRA.floresta}"/>
  <circle cx="32" cy="34" r="25" fill="${TERRA.floresta2}" opacity=".45"/>${figure}
  <path d="M-2 57 C9 51 17 52.5 25 55.5 C35 50 47 48 66 54 V66 H-2Z" fill="${TERRA.brotoDark}"/>
  <path d="M-2 61 C12 56.5 23 57.5 33 60 C43 57 54 57 66 59 V66 H-2Z" fill="${TERRA.broto}"/>
  </g>`;
}

export function markSvg(opts: MarkOptions = {}, size = 64) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="${size}" height="${size}">${markMarkup(opts)}</svg>`;
}
