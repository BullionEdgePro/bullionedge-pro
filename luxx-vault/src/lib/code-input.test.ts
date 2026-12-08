import { describe, expect, it } from "vitest";
import { codeDigits, nextDigits, safeNext } from "./code-input";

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

describe("safeNext after confirming", () => {
  it("falls back to the welcome page for tab tricks", () => {
    expect(safeNext("/\t/evil.example")).toBe("/account?welcome=1");
  });
});

describe("nextDigits", () => {
  const filled = ["4", "8", "2", "9", "1", "7"];

  it("types one digit and moves on", () => {
    expect(nextDigits(["", "", "", "", "", ""], 0, "4")).toEqual({ digits: ["4", "", "", "", "", ""], focus: 1 });
  });

  it("overwrites a box that already has a digit without wiping the rest", () => {
    expect(nextDigits(filled, 2, "25")).toEqual({ digits: ["4", "8", "5", "9", "1", "7"], focus: 3 });
    expect(nextDigits(filled, 2, "52")).toEqual({ digits: ["4", "8", "5", "9", "1", "7"], focus: 3 });
    expect(nextDigits(filled, 2, "22")).toEqual({ digits: filled, focus: 3 });
  });

  it("fills every box from a pasted or suggested code", () => {
    expect(nextDigits(["", "", "", "", "", ""], 3, "482 917")).toEqual({ digits: filled, focus: 5 });
  });

  it("clears a box", () => {
    expect(nextDigits(filled, 5, "")).toEqual({ digits: ["4", "8", "2", "9", "1", ""], focus: 5 });
  });
});
