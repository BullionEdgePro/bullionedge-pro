/**
 * Draws the Orvane emblem, "The Solitaire": a gold ring (the O) with one
 * brilliant-cut diamond set on top. Pure string building, so the same artwork
 * serves the React component, the icon/file build scripts, the 3D bar's stamp
 * texture and the listing-photo watermark.
 *
 * Detail levels:
 *  - "full":   metal-gold ring, ice diamond with champagne facet lines and a glint.
 *  - "simple": for 16–48px (favicon, app icon): a heavier ring and the diamond's
 *              outline only, no inner facet lines.
 *  - "mono":   one colour (currentColor or `color`), facet lines cut out of the
 *              stone — for photo watermarks and light backgrounds.
 */
import { brand } from "@/config/brand";
import { LOGO } from "./logo-data";

/** The shop name as SVG text: & and friends escaped. */
const LABEL = brand.publicName.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");

export type EmblemDetail = "full" | "simple" | "mono";

export interface EmblemOptions {
  /** Unique prefix for gradient/mask ids (several emblems can share a page). */
  id: string;
  detail?: EmblemDetail;
  /** Ring finish for "full": polished metal, or a softer foil gradient. */
  frame?: "flat" | "foil";
  /** Adds classes the CSS uses for the draw-in and twinkle animation. */
  animate?: boolean;
  /** Mono colour; defaults to currentColor. */
  color?: string;
  /** Solid backdrop (icons): a rounded square behind the emblem. */
  background?: string;
  backgroundRadius?: number;
  /** Shrinks the artwork inside the 200 box (icons need a safe margin). */
  inset?: number;
}

/** Champagne gold: the facet lines and the wordmark. */
export const LOGO_GOLD = "#D6B26E";
const ICE = "#BFD8E4";

function glintPath(x: number, y: number, L: number): string {
  const w = L * 0.16;
  return `M${x - L} ${y}L${x - w} ${y - w}L${x} ${y - L}L${x + w} ${y - w}L${x + L} ${y}L${x + w} ${y + w}L${x} ${y + L}L${x - w} ${y + w}Z`;
}

/** Inner markup for a `<svg viewBox="0 0 200 200">`. */
export function emblemMarkup(o: EmblemOptions): string {
  const { id, detail = "full", frame = "flat", animate = false } = o;
  const { ring, diamond } = LOGO;
  const inset = o.inset ?? 0;
  const scale = (200 - inset * 2) / 200;
  const wrapOpen = inset ? `<g transform="translate(${inset} ${inset}) scale(${scale})">` : "<g>";
  const bg = o.background ? `<rect width="200" height="200" rx="${o.backgroundRadius ?? 0}" fill="${o.background}"/>` : "";
  const draw = animate ? ` class="lx-frame" pathLength="1"` : "";
  const circle = (stroke: string, width: number) =>
    `<circle cx="${ring.cx}" cy="${ring.cy}" r="${ring.r}" fill="none" stroke="${stroke}" stroke-width="${width}"${draw}/>`;

  if (detail === "mono") {
    const c = o.color ?? "currentColor";
    return (
      `<defs><mask id="${id}-m"><rect width="200" height="200" fill="#fff"/>` +
      `<path d="${diamond.facets.join("")}" stroke="#000" stroke-width="3" fill="none" stroke-linejoin="round"/></mask></defs>` +
      bg +
      wrapOpen +
      circle(c, ring.stroke) +
      `<path d="${diamond.outline}" fill="${c}" stroke="${c}" stroke-width="3" stroke-linejoin="round" mask="url(#${id}-m)"/>` +
      `</g>`
    );
  }

  const metal =
    `<linearGradient id="${id}-metal" x1="0" y1="0" x2="1" y2="1">` +
    `<stop offset="0" stop-color="#F7E3AE"/><stop offset=".45" stop-color="${LOGO_GOLD}"/><stop offset="1" stop-color="#9C7433"/></linearGradient>` +
    `<linearGradient id="${id}-ice" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="${ICE}"/></linearGradient>`;

  if (detail === "simple") {
    const c = o.color ? o.color : `url(#${id}-metal)`;
    return (
      `<defs>${metal}</defs>` +
      bg +
      wrapOpen +
      circle(c, ring.stroke + 4) +
      `<path d="${diamond.outline}" fill="url(#${id}-ice)" stroke="${o.color ?? LOGO_GOLD}" stroke-width="6" stroke-linejoin="round"/>` +
      `</g>`
    );
  }

  // full
  const foil =
    `<linearGradient id="${id}-foil" x1="0" y1="0" x2="1" y2="1">` +
    `<stop offset="0" stop-color="#F6D7AE"/><stop offset=".3" stop-color="#E8BA88"/><stop offset=".55" stop-color="#B98A55"/>` +
    `<stop offset=".78" stop-color="#F3CE9D"/><stop offset="1" stop-color="#C99A62"/></linearGradient>`;
  const ringPaint = frame === "foil" ? `url(#${id}-foil)` : `url(#${id}-metal)`;
  const gl = diamond.glint;
  return (
    `<defs>${metal}${foil}</defs>` +
    bg +
    wrapOpen +
    circle(ringPaint, ring.stroke) +
    // A fine highlight on the ring's upper edge.
    `<circle cx="${ring.cx}" cy="${ring.cy}" r="${ring.r + ring.stroke / 2 - 1.5}" fill="none" stroke="#FFF6D8" stroke-opacity=".45" stroke-width="1.4"/>` +
    `<g class="${animate ? "lx-stone" : ""}" style="--i:0">` +
    `<path d="${diamond.outline}" fill="url(#${id}-ice)" stroke="${LOGO_GOLD}" stroke-width="3" stroke-linejoin="round"/>` +
    `<path d="${diamond.facets.join("")}" stroke="${LOGO_GOLD}" stroke-width="1.8" fill="none" stroke-linejoin="round" stroke-linecap="round"/>` +
    `</g>` +
    `<path class="${animate ? "lx-glint" : ""}" style="--i:0" fill="#fff" d="${glintPath(gl.x, gl.y, gl.r)}"/>` +
    `</g>`
  );
}

export function emblemSvg(o: EmblemOptions & { title?: string }): string {
  const title = o.title ?? "Orvane";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${LOGO.viewBox}" role="img" aria-label="${title}">${emblemMarkup(o)}</svg>\n`;
}

/** Emblem plus wordmark as outlines, for standalone files (the site uses live text). */
export function lockupSvg(o: EmblemOptions & { layout: "stacked" | "horizontal"; textColor?: string; taglineColor?: string }): string {
  const text = o.textColor ?? LOGO_GOLD;
  const tagColor = o.taglineColor ?? text;
  const w = LOGO.wordmark.box;
  const t = LOGO.tagline.box;
  const ww = w.x2 - w.x1;
  const tw = t.x2 - t.x1;
  const emblem = `<svg x="0" y="0" width="200" height="200" viewBox="0 0 200 200">${emblemMarkup(o)}</svg>`;
  if (o.layout === "stacked") {
    // Wordmark width matched to the emblem's, tagline to the wordmark's.
    const W = 300;
    const sw = (W * 0.86) / ww;
    const st = (W * 0.86) / tw;
    const top = 210;
    const wordY = top + (w.y2 - w.y1) * sw;
    const tagY = wordY + 18 + (t.y2 - t.y1) * st;
    const H = Math.ceil(tagY + 10);
    return (
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${LABEL}">` +
      (o.background ? `<rect width="${W}" height="${H}" fill="${o.background}"/>` : "") +
      `<g transform="translate(50 0)">${emblem}</g>` +
      `<path transform="translate(${(W - ww * sw) / 2 - w.x1 * sw} ${wordY - w.y2 * sw}) scale(${sw})" d="${LOGO.wordmark.d}" fill="${text}"/>` +
      `<path transform="translate(${(W - tw * st) / 2 - t.x1 * st} ${tagY - t.y2 * st}) scale(${st})" d="${LOGO.tagline.d}" fill="${tagColor}"/>` +
      `</svg>\n`
    );
  }
  // horizontal: emblem left, wordmark right
  const sw = 92 / (w.y2 - w.y1);
  const textW = ww * sw;
  const st = textW / tw;
  const x = 222;
  const W = Math.ceil(x + textW + 8);
  const wordTop = 42;
  const wordBottom = wordTop + (w.y2 - w.y1) * sw;
  const tagBottom = wordBottom + 16 + (t.y2 - t.y1) * st;
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} 200" role="img" aria-label="${LABEL}">` +
    (o.background ? `<rect width="${W}" height="200" fill="${o.background}"/>` : "") +
    emblem +
    `<path transform="translate(${x - w.x1 * sw} ${wordBottom - w.y2 * sw}) scale(${sw})" d="${LOGO.wordmark.d}" fill="${text}"/>` +
    `<path transform="translate(${x - t.x1 * st} ${tagBottom - t.y2 * st}) scale(${st})" d="${LOGO.tagline.d}" fill="${tagColor}"/>` +
    `</svg>\n`
  );
}
