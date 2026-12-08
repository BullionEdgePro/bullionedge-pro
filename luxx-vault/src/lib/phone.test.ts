import { describe, expect, it } from "vitest";
import { formatUaeMobile, isUaeMobile, maskUaeMobile, normalizeUaeMobile } from "./phone";

describe("normalizeUaeMobile", () => {
  it("accepts every common way of writing a UAE mobile number", () => {
    for (const v of [
      "056 758 4469",
      "+971 56 758 4469",
      "971567584469",
      "0567584469",
      "567584469",
      "+971567584469",
      "00971 56 758 4469",
      "056-758-4469",
      "(056) 758 4469",
      "  056.758.4469 ",
      "+971 (56) 758-4469",
    ]) {
      expect(normalizeUaeMobile(v), v).toBe("+971567584469");
    }
  });

  it("rejects landlines, foreign numbers, wrong lengths and junk", () => {
    for (const v of [
      "",
      null,
      undefined,
      "+971 4 123 4567", // Dubai landline: no SMS
      "04 123 4567",
      "0917 192 5982", // Philippine mobile
      "+639171925982",
      "+14155550123", // US
      "056758446", // one digit short
      "05675844699", // one digit long
      "+971 46 758 4469", // not a 5X mobile prefix
      "056 758 4469 ext 2",
      "abc0567584469",
      "+00971567584469",
      "971567584469 0",
    ]) {
      expect(normalizeUaeMobile(v as string), String(v)).toBeNull();
    }
  });

  it("isUaeMobile mirrors normalisation", () => {
    expect(isUaeMobile("056 758 4469")).toBe(true);
    expect(isUaeMobile("12345")).toBe(false);
  });
});

describe("formatting and masking", () => {
  it("formats E.164 for display", () => expect(formatUaeMobile("+971567584469")).toBe("+971 56 758 4469"));
  it("masks all but the last four digits", () => expect(maskUaeMobile("+971567584469")).toBe("+971 5• ••• 4469"));
  it("never echoes something that is not a valid number", () => {
    expect(maskUaeMobile("0567")).toBe("—");
    expect(maskUaeMobile(null)).toBe("—");
    expect(formatUaeMobile("+639171234567")).toBe("+639171234567");
  });
});
