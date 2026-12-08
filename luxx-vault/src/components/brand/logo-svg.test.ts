import { describe, expect, it } from "vitest";
import { LOGO } from "./logo-data";
import { emblemMarkup, emblemSvg, lockupSvg } from "./logo-svg";

describe("the Solitaire emblem geometry", () => {
  it("is a ring centred at 58% height with a stroke of about 7% of the box", () => {
    expect(LOGO.viewBox).toBe("0 0 200 200");
    expect(LOGO.ring.cx).toBe(100);
    expect(LOGO.ring.cy).toBe(116);
    expect(LOGO.ring.stroke).toBe(14);
  });

  it("sets one brilliant-cut diamond on top of the ring", () => {
    const d = LOGO.diamond;
    // The stone sits over the top of the ring, centred on it.
    expect(d.cx).toBe(LOGO.ring.cx);
    expect(d.culetY).toBeGreaterThan(LOGO.ring.cy - LOGO.ring.r - LOGO.ring.stroke / 2);
    expect(d.tableY).toBeGreaterThan(0);
    expect(d.facets.length).toBeGreaterThanOrEqual(4);
  });

  it("stays inside the box", () => {
    const top = LOGO.diamond.tableY;
    const bottom = LOGO.ring.cy + LOGO.ring.r + LOGO.ring.stroke / 2;
    expect(top).toBeGreaterThanOrEqual(8);
    expect(bottom).toBeLessThanOrEqual(192);
  });
});

describe("emblem detail levels", () => {
  it("full: gold ring, ice diamond with champagne facet lines", () => {
    const svg = emblemMarkup({ id: "t", detail: "full" });
    expect(svg).toContain("<circle");
    expect(svg).toContain("#BFD8E4");
    expect(svg).toContain(LOGO.diamond.facets[0]);
  });

  it("simple: drops the inner facet lines", () => {
    const svg = emblemMarkup({ id: "t", detail: "simple" });
    expect(svg).toContain("<circle");
    for (const f of LOGO.diamond.facets) expect(svg).not.toContain(f);
  });

  it("mono: one colour only", () => {
    const svg = emblemMarkup({ id: "t", detail: "mono", color: "#123456" });
    const colours = new Set(svg.match(/#[0-9A-Fa-f]{6}\b/g));
    colours.delete("#FFFFFF");
    colours.delete("#000000"); // mask
    expect([...colours]).toEqual(["#123456"]);
  });

  it("names Orvane, and the lockups carry the wordmark", () => {
    expect(emblemSvg({ id: "t" })).toContain('aria-label="Orvane"');
    const stacked = lockupSvg({ id: "t", layout: "stacked" });
    expect(stacked).toContain(LOGO.wordmark.d.slice(0, 40));
    expect(stacked).toContain(LOGO.tagline.d.slice(0, 40));
  });

  it("names the shop in the label, with the & written safely for SVG", () => {
    for (const layout of ["stacked", "horizontal"] as const) {
      const svg = lockupSvg({ id: "t", layout });
      expect(svg).toContain('aria-label="Orvane Golds &amp; Diamonds"');
      expect(svg).not.toMatch(/&(?!amp;|lt;|gt;|quot;|#)/);
    }
  });
});
