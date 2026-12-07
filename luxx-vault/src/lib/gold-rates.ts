/**
 * Gold valuation on Dubai's published retail rates (AED per gram, before 5%
 * VAT and making charges). Pure functions, safe on the server and in the
 * browser. Silver, platinum and palladium stay on plain spot maths.
 */
import { aedPerGram } from "@/lib/pricing";

export type DubaiKarat = 24 | 22 | 21 | 18 | 14;

/** Dubai karats, highest first, with the fineness each is sold at. */
export const DUBAI_KARATS: readonly { karat: DubaiKarat; permille: number }[] = [
  { karat: 24, permille: 999 },
  { karat: 22, permille: 916 },
  { karat: 21, permille: 875 },
  { karat: 18, permille: 750 },
  { karat: 14, permille: 585 },
];

const TOP = DUBAI_KARATS[0]!;
const BOTTOM = DUBAI_KARATS[DUBAI_KARATS.length - 1]!;

export type GoldRates = {
  perGram: Record<DubaiKarat, number>;
  /** True when the whole card is our estimate from spot, because the Dubai source was unavailable. */
  estimated: boolean;
  source: string;
  sourceUrl: string;
  /** ISO time we last read (or estimated) the card. */
  checkedAt: string;
  /** The source's own "Updated …" text, when it gave one. */
  sourceUpdated?: string | null;
};

export const DUBAI_RATE_SOURCE = "Dubai Jewellery Group";
export const DUBAI_RATE_URL = "https://dubaicityofgold.com/dubai-gold-rate-today/";

/** 24K retail rate over pure spot, and each karat's rate as a share of 24K, from the 8 Dec 2026 card. */
const FALLBACK_24K_PREMIUM = 1.0147;
const FALLBACK_RATIO_TO_24K: Record<DubaiKarat, number> = { 24: 1, 22: 0.9255, 21: 0.8874, 18: 0.761, 14: 0.5933 };

const quarter = (v: number) => Math.round(v * 4) / 4;

/** AED per gram of gold at any fineness (permille: 999, 916, 833, …). */
export function goldRateAed(rates: GoldRates, purityPermille: number): { aedPerGram: number; estimated: boolean } {
  const p = Math.round(purityPermille);
  const exact = DUBAI_KARATS.find((k) => k.permille === p);
  if (exact) return { aedPerGram: rates.perGram[exact.karat], estimated: rates.estimated };

  if (p > TOP.permille) return { aedPerGram: rates.perGram[TOP.karat], estimated: true };
  if (p < BOTTOM.permille) return { aedPerGram: (rates.perGram[BOTTOM.karat] * p) / BOTTOM.permille, estimated: true };

  // Highest first: `lo` is the first karat below p, `hi` the one just above it.
  const i = DUBAI_KARATS.findIndex((k) => k.permille < p);
  const lo = DUBAI_KARATS[i]!;
  const hi = DUBAI_KARATS[i - 1]!;
  const t = (p - lo.permille) / (hi.permille - lo.permille);
  return { aedPerGram: rates.perGram[lo.karat] + (rates.perGram[hi.karat] - rates.perGram[lo.karat]) * t, estimated: true };
}

/** Value in AED of `grams` of gold at a fineness, on the Dubai rate. */
export function goldValueAed(rates: GoldRates, grams: number, purityPermille: number): { aed: number; estimated: boolean } {
  const r = goldRateAed(rates, purityPermille);
  return { aed: r.aedPerGram * grams, estimated: r.estimated };
}

/**
 * Our estimate of the Dubai card from world spot, for when the source is down.
 * Follows the last good card's ratio to spot when we have one.
 */
export function estimateGoldRates(
  spotUsdPerOz: number,
  last?: { perGram: Record<DubaiKarat, number>; spotUsdPerOz: number },
): Record<DubaiKarat, number> {
  const out = {} as Record<DubaiKarat, number>;
  if (last && last.spotUsdPerOz > 0) {
    const move = spotUsdPerOz / last.spotUsdPerOz;
    for (const { karat } of DUBAI_KARATS) out[karat] = quarter(last.perGram[karat] * move);
    return out;
  }
  const k24 = aedPerGram(spotUsdPerOz) * FALLBACK_24K_PREMIUM;
  for (const { karat } of DUBAI_KARATS) out[karat] = quarter(k24 * FALLBACK_RATIO_TO_24K[karat]);
  return out;
}
