import { describe, expect, it } from "vitest";
import { safeNext } from "./safe-next";

describe("safeNext", () => {
  it("keeps same-site paths", () => expect(safeNext("/account/security")).toBe("/account/security"));
  it("rejects other sites and tricks", () => {
    for (const v of ["https://evil.example", "//evil.example", "/\\evil.example", "javascript:alert(1)", "", null]) expect(safeNext(v)).toBe("/account");
  });
  it("rejects paths that browsers turn into another site", () => {
    expect(safeNext("/\t/evil.example")).toBe("/account");
    expect(safeNext("/\n/evil.example")).toBe("/account");
    expect(safeNext("/\r/evil.example")).toBe("/account");
    expect(safeNext("/\\evil.example")).toBe("/account");
    expect(safeNext("/account\\..")).toBe("/account");
  });
  it("keeps the query and fragment of a good path", () => {
    expect(safeNext("/account?welcome=1#top")).toBe("/account?welcome=1#top");
  });
});
