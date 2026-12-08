import { describe, expect, it } from "vitest";
import type { Market } from "@/lib/market";
import { WHOLE_MARKET_ESTIMATE } from "@/lib/prices-format";
import { tickerItems } from "./ticker-items";

const card = { perGram: { 24: 453, 22: 419.25, 21: 402, 18: 344.75, 14: 268.75 }, estimated: false, source: "x", sourceUrl: "y", checkedAt: "z" };
const metal = (aedPerGram: number) => ({ aedPerGram, change24hPct: 0.4 });
const market = (goldRates: typeof card | null) =>
  ({ metals: { gold: metal(448), silver: metal(5.4), platinum: metal(140), palladium: metal(120) }, goldRates }) as unknown as Market;
const gold = (m: Market | null) => tickerItems(m).filter((i) => i.label.startsWith("Gold"));

describe("tickerItems", () => {
  it("shows Dubai's card as it is", () => {
    const g = gold(market(card));
    expect(g.map((i) => i.estimate)).toEqual([null, null, null]);
    expect(g[0]!.value).toContain("453");
  });

  it("labels gold as an estimate when the card is one or is missing", () => {
    expect(gold(market({ ...card, estimated: true })).every((i) => i.estimate === WHOLE_MARKET_ESTIMATE)).toBe(true);
    expect(gold(market(null)).every((i) => i.estimate === WHOLE_MARKET_ESTIMATE)).toBe(true);
  });

  it("never labels other metals or an empty board", () => {
    expect(tickerItems(market(null)).filter((i) => !i.label.startsWith("Gold")).every((i) => i.estimate === null)).toBe(true);
    expect(tickerItems(null).every((i) => i.estimate === null)).toBe(true);
  });
});
