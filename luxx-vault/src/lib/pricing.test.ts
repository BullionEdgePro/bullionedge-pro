import { describe, expect, it } from "vitest";
import { KARATS, aedPerGram, aedPerGramAtKarat } from "./pricing";

describe("aedPerGram", () => {
  it("converts USD/oz to AED/g at the 3.6725 peg", () => {
    // $31.1035 per troy ounce is $1 per gram, which is AED 3.6725.
    expect(aedPerGram(31.1035)).toBeCloseTo(3.6725, 10);
    expect(aedPerGram(4000)).toBeCloseTo(472.29, 2); // 4000 × 3.6725 ÷ 31.1035
  });

  it("rejects zero, negative and NaN inputs", () => {
    expect(() => aedPerGram(0)).toThrow(RangeError);
    expect(() => aedPerGram(-1)).toThrow(RangeError);
    expect(() => aedPerGram(Number.NaN)).toThrow(RangeError);
  });
});

describe("aedPerGramAtKarat", () => {
  it("applies the purity factor", () => {
    const pure = aedPerGram(4000);
    expect(aedPerGramAtKarat(4000, 24)).toBeCloseTo(pure * 0.999, 6);
    expect(aedPerGramAtKarat(4000, 18)).toBeCloseTo(pure * 0.75, 6);
  });

  it("lists karats high to low", () => {
    expect(KARATS[0]).toBe(24);
  });
});
