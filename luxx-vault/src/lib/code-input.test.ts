import { describe, expect, it } from "vitest";
import { codeDigits, safeNext } from "./code-input";

describe("codeDigits", () => {
  it("keeps the six digits however the code was pasted", () => {
    expect(codeDigits("482 917")).toBe("482917");
    expect(codeDigits("482-917")).toBe("482917");
    expect(codeDigits(" Your code: 482917\n")).toBe("482917");
    expect(codeDigits("4829170")).toBe("482917");
  });

  it("gives nothing for text without digits", () => {
    expect(codeDigits("ab")).toBe("");
  });
});

describe("safeNext", () => {
  it("keeps a path on this site", () => {
    expect(safeNext("/account/verification?welcome=1")).toBe("/account/verification?welcome=1");
  });

  it("never sends anyone off the site", () => {
    expect(safeNext("https://evil.example")).toBe("/account?welcome=1");
    expect(safeNext("//evil.example")).toBe("/account?welcome=1");
    expect(safeNext("/\\evil.example")).toBe("/account?welcome=1");
    expect(safeNext(null)).toBe("/account?welcome=1");
  });
});
