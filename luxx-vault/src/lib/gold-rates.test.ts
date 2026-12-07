import { describe, expect, it } from "vitest";
import { estimateGoldRates, goldRateAed, goldValueAed, type GoldRates } from "./gold-rates";

const rates: GoldRates = {
  perGram: { 24: 453, 22: 419.25, 21: 402, 18: 344.75, 14: 268.75 },
  estimated: false,
  source: "Dubai Jewellery Group",
  sourceUrl: "https://dubaicityofgold.com/dubai-gold-rate-today/",
  checkedAt: "2026-12-08T08:00:00.000Z",
};

describe("goldRateAed", () => {
  it("returns the published rate for a Dubai karat", () => {
    expect(goldRateAed(rates, 916)).toEqual({ aedPerGram: 419.25, estimated: false });
    expect(goldRateAed(rates, 999).aedPerGram).toBe(453);
    expect(goldRateAed(rates, 585)).toEqual({ aedPerGram: 268.75, estimated: false });
  });

  it("interpolates between two published karats and says it is an estimate", () => {
    const k20 = goldRateAed(rates, 833);
    expect(k20.estimated).toBe(true);
    expect(k20.aedPerGram).toBeCloseTo(344.75 + ((402 - 344.75) * (833 - 750)) / (875 - 750), 2);
    expect(goldRateAed(rates, 958).aedPerGram).toBeGreaterThan(419.25);
    expect(goldRateAed(rates, 958).aedPerGram).toBeLessThan(453);
  });

  it("scales the 14K rate below 14K", () => {
    expect(goldRateAed(rates, 417).aedPerGram).toBeCloseTo((268.75 * 417) / 585, 2);
    expect(goldRateAed(rates, 417).estimated).toBe(true);
  });

  it("caps at the 24K rate above 999", () => {
    expect(goldRateAed(rates, 1000)).toEqual({ aedPerGram: 453, estimated: true });
  });

  it("carries a whole-market estimate through", () => {
    expect(goldRateAed({ ...rates, estimated: true }, 916).estimated).toBe(true);
  });
});

describe("goldValueAed", () => {
  it("multiplies the karat rate by the weight", () => {
    expect(goldValueAed(rates, 10, 750)).toEqual({ aed: 3447.5, estimated: false });
  });
});

describe("estimateGoldRates", () => {
  it("uses the fallback ratios with no earlier reading", () => {
    expect(estimateGoldRates(3781.17)[22]).toBeCloseTo(446.46 * 1.0147 * 0.9255, 0);
  });

  it("rounds every karat to the nearest 0.25", () => {
    for (const v of Object.values(estimateGoldRates(3781.17))) expect((v * 4) % 1).toBe(0);
  });

  it("follows the last good reading's ratio to spot", () => {
    const est = estimateGoldRates(3781.17 * 1.01, { perGram: rates.perGram, spotUsdPerOz: 3781.17 });
    expect(est[24]).toBeCloseTo(453 * 1.01, 0);
    expect(est[18]).toBeCloseTo(344.75 * 1.01, 0);
  });
});
