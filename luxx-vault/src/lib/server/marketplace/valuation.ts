/**
 * Live valuation of marketplace items: melt value from today's spot, the
 * asking price (fixed, or pegged to spot), and how far the price sits above or
 * below melt. Pure, so the server, the sell wizard and the tests share it.
 * The server always recomputes; a price from the browser is never trusted.
 */
import { BELOW_MELT_WARNING, type Metal } from "@/config/catalog";
import { goldRateAed, goldValueAed, type GoldRates } from "@/lib/gold-rates";
import { PURITY_ESTIMATE, WHOLE_MARKET_ESTIMATE } from "@/lib/prices-format";
import { meltValueAed, premiumOverMeltPct, purityFromKarat, purityFromPermille } from "@/lib/market";

/**
 * Pure-metal AED per gram by metal (from getMarket()), plus Dubai's gold rates
 * when we have them: gold is valued on those. Missing = no live price.
 */
export type SpotTable = Partial<Record<Metal, number>> & { goldRates?: GoldRates | null };

export type ValuationInput = {
  metal?: string | null;
  karat?: number | null;
  finenessPermille?: number | null;
  weightGrams: number;
  pricingMode: string;
  priceAed?: number | null;
  premiumPct?: number | null;
  /** Spot-pegged only: AED per gram added to the metal value before premiumPct is applied. */
  makingAedPerGram?: number | null;
};

export type Valuation = {
  /** Metal content at today's spot, or null for stones and when prices are unavailable. */
  meltAed: number | null;
  /** What the buyer pays today, or null when a spot-pegged price can't be computed. */
  priceAed: number | null;
  /** Price vs melt in percent (+8.2 = 8.2% above melt). */
  premiumPct: number | null;
  /** Priced below BELOW_MELT_WARNING × melt: show "Verify before buying". */
  belowMelt: boolean;
  /** Price is pegged to spot and moves with the market. */
  live: boolean;
  /** Why the gold value is an estimate (say it next to the figure), or null when it is a published Dubai rate or not gold. */
  estimate: string | null;
};

const METAL_SET = new Set(["gold", "silver", "platinum", "palladium"]);

/** Fraction of pure metal, or null when the item has no declared metal content. */
export function itemPurity(item: Pick<ValuationInput, "metal" | "karat" | "finenessPermille">): number | null {
  if (!item.metal || !METAL_SET.has(item.metal)) return null;
  if (item.metal === "gold" && item.karat) return purityFromKarat(item.karat);
  if (item.finenessPermille && item.finenessPermille > 0 && item.finenessPermille <= 1000) return purityFromPermille(item.finenessPermille);
  return null;
}

export function meltFor(item: ValuationInput, spot: SpotTable): number | null {
  const purity = itemPurity(item);
  if (purity === null) return null;
  if (item.metal === "gold" && spot.goldRates) {
    const v = item.weightGrams > 0 ? goldValueAed(spot.goldRates, item.weightGrams, purity * 1000).aed : 0;
    return v > 0 ? v : null;
  }
  const perGram = item.metal ? spot[item.metal as Metal] : undefined;
  if (!perGram) return null;
  const melt = meltValueAed(perGram, item.weightGrams, purity);
  return melt > 0 ? melt : null;
}

export function valueItem(item: ValuationInput, spot: SpotTable): Valuation {
  const meltAed = meltFor(item, spot);
  const live = item.pricingMode === "spot_premium";
  let priceAed: number | null = null;
  if (live) {
    const making = item.makingAedPerGram && item.makingAedPerGram > 0 ? item.makingAedPerGram * item.weightGrams : 0;
    priceAed = meltAed !== null && item.premiumPct !== null && item.premiumPct !== undefined ? roundAed((meltAed + making) * (1 + item.premiumPct / 100)) : null;
  } else if (item.priceAed && item.priceAed > 0) {
    priceAed = item.priceAed;
  }
  const premiumPct = priceAed !== null && meltAed !== null ? premiumOverMeltPct(priceAed, meltAed) : null;
  const belowMelt = priceAed !== null && meltAed !== null && priceAed < BELOW_MELT_WARNING * meltAed;
  return { meltAed, priceAed, premiumPct, belowMelt, live, estimate: goldEstimate(item, spot, meltAed) };
}

/** Gold valued off a missing or estimated card, or at a purity Dubai doesn't publish, is an estimate. */
function goldEstimate(item: ValuationInput, spot: SpotTable, meltAed: number | null): string | null {
  if (item.metal !== "gold" || meltAed === null) return null;
  if (!spot.goldRates || spot.goldRates.estimated) return WHOLE_MARKET_ESTIMATE;
  const purity = itemPurity(item);
  return purity !== null && goldRateAed(spot.goldRates, purity * 1000).estimated ? PURITY_ESTIMATE : null;
}

/** Whole dirhams: listings are priced to the dirham, never to the fils. */
export function roundAed(v: number): number {
  return Math.round(v);
}

/**
 * A starting point for the asking price, as a premium range over melt. It is
 * guidance for the seller, never a valuation: workmanship, brand and stones
 * are theirs to price.
 */
export function suggestedPremiumRange(category: string, form?: string | null): { low: number; high: number } {
  if (form === "scrap") return { low: -5, high: 2 };
  if (category === "gold_bullion" || form === "bar" || form === "coin") return { low: 2, high: 8 };
  if (category === "silver" || category === "platinum" || category === "palladium") return { low: 5, high: 30 };
  return { low: 5, high: 25 };
}

export function median(values: readonly number[]): number | null {
  const v = values.filter((x) => Number.isFinite(x)).sort((a, b) => a - b);
  if (!v.length) return null;
  const mid = Math.floor(v.length / 2);
  return v.length % 2 ? v[mid]! : (v[mid - 1]! + v[mid]!) / 2;
}

/** "+8.2% over melt", "−12.0% under melt", "At melt". */
export function premiumLabel(pct: number | null): string {
  if (pct === null) return "";
  if (Math.abs(pct) < 0.05) return "At melt";
  return `${pct > 0 ? "+" : "−"}${Math.abs(pct).toFixed(1)}% ${pct > 0 ? "over" : "under"} melt`;
}
