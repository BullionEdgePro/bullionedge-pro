import { describe, expect, it } from "vitest";
import { CITIES, LOCATION_CODE, PROVINCES, REGIONS, areasOf, isLocationCode, isValidLocation, placeLabel, provinceName, regionShort } from "./locations";

describe("UAE data", () => {
  it("has the seven emirates, Dubai first", () => {
    expect(REGIONS.map((r) => r.code)).toEqual(["dubai", "abu-dhabi", "sharjah", "ajman", "umm-al-quwain", "ras-al-khaimah", "fujairah"]);
  });
  it("gives every emirate areas and has no province level", () => {
    for (const r of REGIONS) expect(areasOf(r.code).length).toBeGreaterThanOrEqual(4);
    expect(areasOf("dubai").map((a) => a.code)).toEqual(
      expect.arrayContaining(["deira", "bur-dubai", "al-barsha", "jumeirah", "dubai-marina", "jlt", "downtown-dubai", "business-bay", "al-quoz", "mirdif", "al-nahda", "dubai-silicon-oasis"]),
    );
    expect(PROVINCES).toHaveLength(0);
    expect(CITIES.every((c) => c.province === null)).toBe(true);
  });
  it("uses unique kebab-case codes", () => {
    const codes = [...REGIONS.map((r) => r.code), ...CITIES.map((c) => c.code)];
    expect(new Set(codes).size).toBe(codes.length);
    for (const code of codes) expect(code).toMatch(LOCATION_CODE);
  });
  it("tells codes from junk", () => {
    expect(isLocationCode("dubai-marina")).toBe(true);
    expect(isLocationCode("'; drop")).toBe(false);
    expect(isLocationCode("Dubai")).toBe(false);
    expect(isLocationCode("")).toBe(false);
  });
});

describe("place labels", () => {
  it("names area and emirate", () => {
    expect(placeLabel("dubai-marina")).toBe("Dubai Marina, Dubai");
    expect(placeLabel("al-ain")).toBe("Al Ain, Abu Dhabi");
    expect(placeLabel("sharjah-al-nahda")).toBe("Al Nahda, Sharjah");
  });
  it("falls back to the emirate, and to nothing for unknown codes", () => {
    expect(placeLabel(null, "sharjah")).toBe("Sharjah");
    expect(regionShort("ras-al-khaimah")).toBe("Ras Al Khaimah");
    expect(placeLabel("045802000", "040000000")).toBe("");
    expect(provinceName("045800000")).toBe("");
  });
});

describe("location validation", () => {
  it("accepts an emirate with one of its areas", () => {
    expect(isValidLocation("dubai", "jlt")).toBe(true);
    expect(isValidLocation("dubai", "jlt", null)).toBe(true);
    expect(isValidLocation("abu-dhabi")).toBe(true);
  });
  it("rejects mismatches, unknown codes and any province", () => {
    expect(isValidLocation("sharjah", "dubai-marina")).toBe(false);
    expect(isValidLocation("040000000")).toBe(false);
    expect(isValidLocation("dubai", "nowhere")).toBe(false);
    expect(isValidLocation("dubai", "deira", "dubai")).toBe(false);
  });
});
