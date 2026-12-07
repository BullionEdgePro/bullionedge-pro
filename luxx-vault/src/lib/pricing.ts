/** Precious-metal price maths shared by the hero, /prices and the calculators. */
import { CURRENCY } from "@/config/currency";

export const GRAMS_PER_TROY_OUNCE = 31.1035;

/** Purity by karat, as specified in the brief (§10). */
export const KARAT_PURITY = {
  24: 0.999,
  22: 0.916,
  21: 0.875,
  18: 0.75,
  14: 0.585,
  10: 0.417,
} as const;

export type Karat = keyof typeof KARAT_PURITY;
export const KARATS = Object.keys(KARAT_PURITY)
  .map(Number)
  .sort((a, b) => b - a) as Karat[];

/** Pure-metal AED per gram from USD per troy ounce (the dirham is pegged to the dollar). */
export function aedPerGram(usdPerOz: number): number {
  if (!(usdPerOz > 0)) throw new RangeError("Prices must be positive");
  return (usdPerOz * CURRENCY.usdPeg) / GRAMS_PER_TROY_OUNCE;
}

/** AED per gram of gold at a given karat, by plain purity (spot maths, not the Dubai retail rate). */
export function aedPerGramAtKarat(usdPerOz: number, karat: Karat): number {
  return aedPerGram(usdPerOz) * KARAT_PURITY[karat];
}
