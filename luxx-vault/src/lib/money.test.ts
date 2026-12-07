import { describe, expect, it } from "vitest";
import { CURRENCY } from "@/config/currency";
import { formatAed } from "./money";
import { aedPerGram } from "./pricing";

describe("money in dirhams", () => {
  it("formats AED with a plain space and grouping", () => {
    expect(formatAed(1234.5, true)).toBe("AED 1,234.50");
    expect(formatAed(453)).toBe("AED 453");
  });

  it("uses the fixed US dollar peg", () => {
    expect(CURRENCY).toEqual({ code: "AED", locale: "en-AE", usdPeg: 3.6725 });
  });

  it("converts USD per troy ounce to AED per gram of pure metal", () => {
    expect(aedPerGram(3781.17)).toBeCloseTo(446.46, 2);
    expect(() => aedPerGram(0)).toThrow(RangeError);
  });
});
