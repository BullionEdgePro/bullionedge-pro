import type { Market } from "@/lib/market";
import { purityFromKarat, ratePerGramAed } from "@/lib/market";
import { estimateLabel, formatPerGram } from "@/lib/prices-format";

export type TickerItem = {
  label: string;
  value: string;
  change: number | null | undefined;
  /** Why this figure is an estimate, or null when it is a published rate. */
  estimate: string | null;
};

/** The header ticker's figures: Dubai's 24K/22K/18K card, then the other metals per gram. */
export function tickerItems(market: Market | null): TickerItem[] {
  const g = market?.metals.gold ?? null;
  const gold = (karat: number): TickerItem => {
    const rate = ratePerGramAed(market, "gold", purityFromKarat(karat));
    return { label: `Gold ${karat}K`, value: formatPerGram(rate?.aedPerGram), change: g?.change24hPct, estimate: estimateLabel(market, "gold", rate) };
  };
  const other = (label: string, metal: "silver" | "platinum" | "palladium"): TickerItem => {
    const p = market?.metals[metal] ?? null;
    return { label, value: formatPerGram(p?.aedPerGram), change: p?.change24hPct, estimate: null };
  };
  return [gold(24), gold(22), gold(18), other("Silver", "silver"), other("Platinum", "platinum"), other("Palladium", "palladium")];
}
