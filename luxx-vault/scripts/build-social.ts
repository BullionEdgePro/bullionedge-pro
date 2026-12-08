/**
 * Social media artwork from the Orvane logo: no photos (owner's rule).
 *
 *   npx tsx scripts/build-social.ts <output folder>
 *
 * Writes:
 *   orvane-profile-1080.png  profile picture for Facebook and TikTok (safe for a circle crop)
 *   orvane-fb-cover-1640x624.png  Facebook Page cover (text kept in the centre, which phones show)
 *   orvane-launch-1080x1350.png  first post: what Orvane is
 */
import * as fontkit from "fontkit";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";
import { emblemSvg, lockupSvg } from "../src/components/brand/logo-svg";

const VELVET = "#17101F";
const VELVET_LIFT = "#2A1C36";
const CHAMPAGNE = "#D6B26E";
const PEARL = "#F4F1EA";

type LineOptions = { weight: 400 | 600 | 700; size: number; tracking: number; cx: number; baseline: number; fill: string; opacity?: number; maxWidth?: number };

/** A line of Cinzel as one SVG path, centred on (cx, baseline). `tracking` is in em; a line wider than maxWidth is set smaller. */
function line(text: string, o: LineOptions): string {
  const font = fontkit.openSync(`scripts/fonts/Cinzel-${o.weight}.ttf`) as fontkit.Font;
  const k = o.size / font.unitsPerEm;
  const run = font.layout(text);
  let d = "";
  let x = 0;
  run.glyphs.forEach((g, i) => {
    d += g.path.scale(k, -k).translate(x, 0).toSVG();
    x += run.positions[i]!.xAdvance * k + (i < run.glyphs.length - 1 ? o.tracking * o.size : 0);
  });
  if (o.maxWidth && x > o.maxWidth) return line(text, { ...o, size: (o.size * o.maxWidth) / x, maxWidth: undefined });
  return `<path transform="translate(${o.cx - x / 2} ${o.baseline})" d="${d}" fill="${o.fill}" opacity="${o.opacity ?? 1}"/>`;
}

/** Repeatable "random" numbers, so the gold dust lands in the same places on every build. */
function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A four-point sparkle. */
function sparkle(cx: number, cy: number, r: number, opacity = 1) {
  return `<path d="M${cx} ${cy - r}Q${cx} ${cy} ${cx + r} ${cy}Q${cx} ${cy} ${cx} ${cy + r}Q${cx} ${cy} ${cx - r} ${cy}Q${cx} ${cy} ${cx} ${cy - r}Z" fill="#FFFFFF" opacity="${opacity}"/>`;
}

/** A small diamond-shaped ornament (a square turned 45°). */
function lozenge(cx: number, cy: number, r: number, fill: string) {
  return `<path d="M${cx} ${cy - r}L${cx + r} ${cy}L${cx} ${cy + r}L${cx - r} ${cy}Z" fill="${fill}"/>`;
}

/** Places a whole SVG document inside another at (x, y) with the given width and height. */
function place(svg: string, x: number, y: number, w: number, h: number) {
  return svg.replace(/^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg"/, `<svg x="${x}" y="${y}" width="${w}" height="${h}"`).replace(/\n$/, "");
}

/**
 * The ways to pay that are live today, as they read at checkout (src/lib/shop.ts).
 * Tabby and Tamara stay off the artwork while they are in test mode.
 */
type PayIcon = "cash" | "card" | "bank" | "parcel" | "calendar";
const WAYS_TO_PAY: [PayIcon, string, string][] = [
  ["cash", "CASH", "IN STORE"],
  ["card", "CARD", "IN STORE"],
  ["bank", "BANK", "TRANSFER"],
  ["parcel", "CASH ON", "DELIVERY"],
  ["calendar", "LAYAWAY", "PAY IN PARTS"],
];

/** A thin gold line icon, about 28px across, centred on (cx, cy). */
function payIcon(kind: PayIcon, cx: number, cy: number) {
  const s = `fill="none" stroke="${CHAMPAGNE}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"`;
  const g = (d: string) => `<g transform="translate(${cx} ${cy})" ${s}>${d}</g>`;
  switch (kind) {
    case "cash":
      return g(`<rect x="-14" y="-8.5" width="28" height="17" rx="2"/><circle cx="0" cy="0" r="4.2"/><path d="M-10 -4.5v0.1M10 4.5v0.1"/>`);
    case "card":
      return g(`<rect x="-14" y="-9.5" width="28" height="19" rx="3"/><path d="M-14 -4h28"/><path d="M-10 4h7M1 4h3"/>`);
    case "bank":
      return g(`<path d="M-14 -5L0 -12L14 -5Z"/><path d="M-9 -2v10M-3 -2v10M3 -2v10M9 -2v10"/><path d="M-14 11h28"/>`);
    case "parcel":
      return g(`<path d="M0 -12L13 -6V7L0 13L-13 7V-6Z"/><path d="M-13 -6L0 0L13 -6M0 0V13"/><path d="M-6.5 -9L6.5 -3"/>`);
    case "calendar":
      return g(`<rect x="-13" y="-9" width="26" height="21" rx="2.5"/><path d="M-13 -3h26M-7 -12v6M7 -12v6"/><path d="M-6 3v0.1M0 3v0.1M6 3v0.1M-6 8v0.1M0 8v0.1"/>`);
  }
}

function velvet(w: number, h: number, id: string) {
  return (
    `<defs><radialGradient id="${id}" cx="50%" cy="45%" r="70%"><stop offset="0" stop-color="${VELVET_LIFT}"/><stop offset="1" stop-color="${VELVET}"/></radialGradient></defs>` +
    `<rect width="${w}" height="${h}" fill="url(#${id})"/>`
  );
}

function profile() {
  const S = 1080;
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${S} ${S}">` +
    velvet(S, S, "pv") +
    `<circle cx="540" cy="540" r="470" fill="none" stroke="${CHAMPAGNE}" stroke-width="3" opacity="0.45"/>` +
    place(emblemSvg({ id: "p", detail: "full", frame: "foil" }), 200, 185, 680, 680) +
    `</svg>`
  );
}

/**
 * Facebook cover, luxury edition: the hook on the left, the Solitaire on the
 * right in a pool of light, inside an art-deco double frame with gold dust.
 * The live Page shows the profile picture below the cover; phones crop the
 * sides, so everything that matters sits between x 270 and x 1370.
 */
function cover() {
  const W = 1640;
  const H = 624;
  const TX = 668; // centre of the text column
  const RX = 1172; // centre of the ring
  const RY = 300;
  const defs =
    `<linearGradient id="cg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F7E6B5"/>` +
    `<stop offset="0.45" stop-color="${CHAMPAGNE}"/><stop offset="1" stop-color="#9C7834"/></linearGradient>` +
    `<radialGradient id="glow" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="${CHAMPAGNE}" stop-opacity="0.34"/>` +
    `<stop offset="0.55" stop-color="${CHAMPAGNE}" stop-opacity="0.08"/><stop offset="1" stop-color="${CHAMPAGNE}" stop-opacity="0"/></radialGradient>` +
    `<linearGradient id="sheen" x1="0" y1="0" x2="1" y2="0.35"><stop offset="0.3" stop-color="#FFFFFF" stop-opacity="0"/>` +
    `<stop offset="0.5" stop-color="#FFFFFF" stop-opacity="0.05"/><stop offset="0.7" stop-color="#FFFFFF" stop-opacity="0"/></linearGradient>`;

  // Gold dust: thicker around the ring, a light scatter elsewhere.
  const rand = seeded(9);
  let dust = "";
  for (let i = 0; i < 170; i++) {
    const nearRing = i < 110;
    const a = rand() * Math.PI * 2;
    const dist = nearRing ? 120 + rand() * 230 : 0;
    const x = nearRing ? RX + Math.cos(a) * dist * 1.25 : 60 + rand() * (W - 120);
    const y = nearRing ? RY + Math.sin(a) * dist * 0.85 : 50 + rand() * (H - 100);
    if (y < 46 || y > H - 46 || x < 46 || x > W - 46) continue;
    if (x > TX - 400 && x < TX + 400 && y > 110 && y < 575) continue; // keep the lettering clean
    dust += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(0.6 + rand() * 1.9).toFixed(2)}" fill="#F3DDA6" opacity="${(0.15 + rand() * 0.5).toFixed(2)}"/>`;
  }

  // Art-deco double frame with ornaments at the middle of each long side.
  const frame =
    `<rect x="26" y="26" width="${W - 52}" height="${H - 52}" fill="none" stroke="url(#cg)" stroke-width="2" opacity="0.75"/>` +
    `<rect x="38" y="38" width="${W - 76}" height="${H - 76}" fill="none" stroke="${CHAMPAGNE}" stroke-width="1" opacity="0.35"/>` +
    [26, H - 26].map((y) => `<rect x="${W / 2 - 70}" y="${y - 6}" width="140" height="12" fill="${VELVET}"/>` + lozenge(W / 2, y, 7, "url(#cg)") + lozenge(W / 2 - 26, y, 3.5, CHAMPAGNE) + lozenge(W / 2 + 26, y, 3.5, CHAMPAGNE)).join("") +
    [[26, 26], [W - 26, 26], [26, H - 26], [W - 26, H - 26]].map(([x, y]) => lozenge(x!, y!, 6, "url(#cg)")).join("");

  // A thin rule with a diamond in the middle, under the eyebrow.
  const rule = (y: number) =>
    `<rect x="${TX - 150}" y="${y}" width="120" height="1.5" fill="${CHAMPAGNE}" opacity="0.7"/>` +
    `<rect x="${TX + 30}" y="${y}" width="120" height="1.5" fill="${CHAMPAGNE}" opacity="0.7"/>` +
    lozenge(TX, y + 0.75, 6, "url(#cg)");

  // Ways to pay: five gold medallions on a thread, a label under each.
  const PAY_Y = 492;
  const STEP = 150;
  const pay =
    `<rect x="${TX - 250}" y="433" width="130" height="1.2" fill="${CHAMPAGNE}" opacity="0.55"/>` +
    `<rect x="${TX + 120}" y="433" width="130" height="1.2" fill="${CHAMPAGNE}" opacity="0.55"/>` +
    lozenge(TX - 250, 433.6, 3.5, CHAMPAGNE) +
    lozenge(TX + 250, 433.6, 3.5, CHAMPAGNE) +
    line("PAY YOUR WAY", { weight: 600, size: 15, tracking: 0.4, cx: TX, baseline: 439, fill: CHAMPAGNE }) +
    `<rect x="${TX - 2 * STEP}" y="${PAY_Y - 0.6}" width="${4 * STEP}" height="1.2" fill="url(#cg)" opacity="0.45"/>` +
    WAYS_TO_PAY.map(([icon, head, sub], i) => {
      const x = TX + (i - 2) * STEP;
      return (
        `<circle cx="${x}" cy="${PAY_Y}" r="27" fill="${VELVET}"/>` +
        `<circle cx="${x}" cy="${PAY_Y}" r="27" fill="none" stroke="url(#cg)" stroke-width="1.6"/>` +
        `<circle cx="${x}" cy="${PAY_Y}" r="22.5" fill="none" stroke="${CHAMPAGNE}" stroke-width="0.7" opacity="0.35"/>` +
        payIcon(icon, x, PAY_Y) +
        line(head, { weight: 700, size: 14.5, tracking: 0.14, cx: x, baseline: PAY_Y + 50, fill: CHAMPAGNE, maxWidth: 138 }) +
        line(sub, { weight: 400, size: 11.5, tracking: 0.16, cx: x, baseline: PAY_Y + 68, fill: PEARL, opacity: 0.78, maxWidth: 138 })
      );
    }).join("");
  const ring = 372;
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}">` +
    velvet(W, H, "cv") +
    `<defs>${defs}</defs>` +
    `<rect width="${W}" height="${H}" fill="url(#sheen)"/>` +
    `<ellipse cx="${RX}" cy="${RY}" rx="330" ry="270" fill="url(#glow)"/>` +
    dust +
    frame +
    // The hook
    line("ORVANE GOLDS & DIAMONDS  ·  DUBAI", { weight: 400, size: 19, tracking: 0.42, cx: TX, baseline: 150, fill: CHAMPAGNE, opacity: 0.95, maxWidth: 700 }) +
    rule(176) +
    line("THE SOUK KNOWS THE PRICE.", { weight: 600, size: 46, tracking: 0.05, cx: TX, baseline: 252, fill: PEARL, maxWidth: 660 }) +
    line("NOW SO DO YOU.", { weight: 700, size: 84, tracking: 0.05, cx: TX, baseline: 346, fill: "url(#cg)", maxWidth: 660 }) +
    line("THE LIVE DUBAI GOLD RATE, PER GRAM, 24K TO 14K", { weight: 400, size: 19, tracking: 0.24, cx: TX, baseline: 398, fill: PEARL, opacity: 0.8, maxWidth: 700 }) +
    pay +
    // The ring, lit
    place(emblemSvg({ id: "cr", detail: "full", frame: "foil" }), RX - ring / 2, RY - ring / 2 - 10, ring, ring) +
    sparkle(RX + 128, RY - 150, 14) +
    sparkle(RX - 120, RY - 60, 7, 0.8) +
    sparkle(RX + 140, RY + 70, 9, 0.7) +
    sparkle(RX - 60, RY + 150, 5, 0.6) +
    `</svg>`
  );
}

function launch() {
  const W = 1080;
  const H = 1350;
  const rows: [string, string][] = [
    ["THE DUBAI RATE, LIVE", "Gold per gram in AED, 24K to 14K"],
    // Only what the site does today: ID checks are still in test mode, so no "verified" claims.
    ["CHECK ANY OFFER", "Compare it with melt value in seconds"],
    ["SELL YOUR GOLD TO US", "Ask for an offer on WhatsApp"],
  ];
  const body = rows
    .map(([head, sub], i) => {
      const y = 840 + i * 132;
      return (
        line(head, { weight: 600, size: 34, tracking: 0.16, cx: W / 2, baseline: y, fill: CHAMPAGNE }) +
        line(sub.toUpperCase(), { weight: 400, size: 21, tracking: 0.12, cx: W / 2, baseline: y + 44, fill: PEARL, opacity: 0.8 })
      );
    })
    .join("");
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}">` +
    velvet(W, H, "lv") +
    `<rect x="48" y="48" width="${W - 96}" height="${H - 96}" fill="none" stroke="${CHAMPAGNE}" stroke-width="2" opacity="0.5"/>` +
    place(lockupSvg({ id: "l", detail: "full", layout: "stacked", frame: "foil" }), 290, 130, 500, 470) +
    `<rect x="440" y="700" width="200" height="2" fill="${CHAMPAGNE}" opacity="0.7"/>` +
    body +
    line("NOW OPEN  ·  ORVANEGOLD.VERCEL.APP", { weight: 400, size: 22, tracking: 0.3, cx: W / 2, baseline: 1240, fill: PEARL, opacity: 0.75 }) +
    `</svg>`
  );
}

async function main() {
  const out = process.argv[2];
  if (!out) throw new Error("Give an output folder.");
  await mkdir(out, { recursive: true });
  const files: [string, string, number, number][] = [
    ["orvane-profile-1080.png", profile(), 1080, 1080],
    ["orvane-fb-cover-1640x624.png", cover(), 1640, 624],
    ["orvane-launch-1080x1350.png", launch(), 1080, 1350],
  ];
  for (const [name, svg, w, h] of files) {
    // Drawn at twice the size, then scaled down, for clean edges.
    await sharp(Buffer.from(svg), { density: 144 }).resize(w, h).png({ compressionLevel: 9 }).toFile(join(out, name));
    console.log(`Wrote ${join(out, name)}`);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
