import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { parseDcogRateCard, parseDcogUpdated, saneAgainstSpot } from "./dubai";

const fixture = readFileSync(path.join(import.meta.dirname, "__fixtures__", "dcog-ratecard.html"), "utf8");
const RATES_8_DEC = { 24: 453, 22: 419.25, 21: 402, 18: 344.75, 14: 268.75 } as const;

describe("the Dubai Jewellery Group rate card", () => {
  it("reads the five karat rates", () => {
    expect(parseDcogRateCard(fixture)).toEqual(RATES_8_DEC);
  });

  it("reads the source's own 'Updated' line", () => {
    expect(parseDcogUpdated(fixture)).toBe("Updated 1 min ago");
    expect(parseDcogUpdated("<html></html>")).toBeNull();
  });

  it("reads the rates when the 24K row carries a 'since yesterday' badge", () => {
    const withBadge = readFileSync(path.join(import.meta.dirname, "__fixtures__", "dcog-ratecard-change.html"), "utf8");
    expect(parseDcogRateCard(withBadge)).toEqual({ 24: 456.5, 22: 422.75, 21: 405.25, 18: 347.5, 14: 271 });
  });

  it("refuses a page without the rate card", () => {
    expect(() => parseDcogRateCard("<html></html>")).toThrow();
  });

  it("refuses a rate that is not a number", () => {
    expect(() => parseDcogRateCard(fixture.replace('data-rate="419.25"', 'data-rate="abc"'))).toThrow();
  });

  it("refuses rates that are out of order", () => {
    // 21K above 22K is a broken page, not a market.
    expect(() => parseDcogRateCard(fixture.replace('data-rate="402.00"', 'data-rate="430.00"'))).toThrow();
  });

  it("refuses a card with a karat missing", () => {
    expect(() => parseDcogRateCard(fixture.replace('<span class="djg-ratecard__karat">14K</span>', ""))).toThrow();
  });
});

describe("checking the Dubai rate against spot", () => {
  it("accepts a 24K rate close to the spot-derived value", () => {
    expect(saneAgainstSpot(RATES_8_DEC, 3781.17)).toBe(true);
  });

  it("rejects a 24K rate more than 5% from spot (446.46 at 3781.17)", () => {
    expect(saneAgainstSpot({ ...RATES_8_DEC, 24: 600 }, 3781.17)).toBe(false);
  });
});
