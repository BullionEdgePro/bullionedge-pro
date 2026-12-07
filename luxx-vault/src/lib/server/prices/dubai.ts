import "server-only";
import { DUBAI_KARATS, type DubaiKarat } from "@/lib/gold-rates";
import { aedPerGram } from "@/lib/pricing";

/**
 * Dubai's official retail gold rates, read from the Dubai Jewellery Group's
 * rate card on dubaicityofgold.com. Every function either returns a checked
 * card or throws; the engine decides what to do about failures.
 */

const DCOG_URL = "https://dubaicityofgold.com/";
const TIMEOUT_MS = 6_000;
const USER_AGENT = "OrvaneGold/1.0 (+https://orvanegold.vercel.app)";
/** The published 24K rate may sit this far from pure spot before we call the card broken. */
const MAX_SPOT_GAP = 0.05;

/** One karat per list item; other markup (a "since yesterday" badge) may sit between the karat and its rate. */
const ROW = /<li>([\s\S]*?)<\/li>/g;
const KARAT = /<span class="djg-ratecard__karat">\s*(\d{2})K\s*<\/span>/;
const RATE = /<strong data-rate="([^"]*)"/;

/** The five karat rates from the rate card. Throws on a missing karat, a bad number or a card out of order. */
export function parseDcogRateCard(html: string): Record<DubaiKarat, number> {
  const start = html.indexOf('id="gold-rate"');
  if (start < 0) throw new Error("Dubai rate card not found");
  const found = new Map<number, number>();
  const end = html.indexOf("</ul>", start);
  for (const row of html.slice(start, end < 0 ? undefined : end).matchAll(ROW)) {
    const body = row[1] ?? "";
    const k = KARAT.exec(body);
    if (!k) continue;
    const karat = Number(k[1]);
    if (found.has(karat)) continue;
    const raw = RATE.exec(body)?.[1] ?? "";
    const rate = /^\d+(\.\d+)?$/.test(raw) ? Number(raw) : NaN;
    if (!(rate > 0)) throw new Error(`Dubai rate card: bad ${karat}K rate "${raw}"`);
    found.set(karat, rate);
  }
  const out = {} as Record<DubaiKarat, number>;
  let previous = Infinity;
  for (const { karat } of DUBAI_KARATS) {
    const rate = found.get(karat);
    if (rate === undefined) throw new Error(`Dubai rate card: no ${karat}K rate`);
    if (!(rate < previous)) throw new Error(`Dubai rate card: ${karat}K is not below the karat above it`);
    out[karat] = rate;
    previous = rate;
  }
  return out;
}

/** The card's own "Updated N mins ago" line, or null. */
export function parseDcogUpdated(html: string): string | null {
  const m = /<span class="djg-ratecard__updated">(?:<i><\/i>)?\s*([^<]{1,60}?)\s*<\/span>/.exec(html);
  return m?.[1] ?? null;
}

/** True when the 24K rate is within 5% of the value worked out from spot. */
export function saneAgainstSpot(perGram: Record<DubaiKarat, number>, spotUsdPerOz: number): boolean {
  const fromSpot = aedPerGram(spotUsdPerOz);
  return Math.abs(perGram[24] / fromSpot - 1) <= MAX_SPOT_GAP;
}

/** Reads today's card. Throws if the page is unreachable or the card is wrong. */
export async function fetchDubaiRates(): Promise<{ perGram: Record<DubaiKarat, number>; sourceUpdated: string | null }> {
  const res = await fetch(DCOG_URL, {
    cache: "no-store",
    signal: AbortSignal.timeout(TIMEOUT_MS),
    headers: { "user-agent": USER_AGENT, accept: "text/html" },
  });
  if (!res.ok) throw new Error(`dubaicityofgold.com answered HTTP ${res.status}`);
  const html = await res.text();
  return { perGram: parseDcogRateCard(html), sourceUpdated: parseDcogUpdated(html) };
}
