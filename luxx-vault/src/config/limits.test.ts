import { describe, expect, it } from "vitest";
import { FACE_POLICY } from "@/lib/face-policy";
import { SHOP_TIER2_MAX_AED } from "@/lib/shop";
import { NEW_SELLER_LIMITS } from "./catalog";

// Limits set in dirhams for Orvane (Dubai), 8 Dec 2026. See the rebrand design.
describe("money limits in AED", () => {
  it("asks for a face check from AED 6,000", () => {
    expect(FACE_POLICY.highValueAed).toBe(6_000);
  });

  it("lets new sellers list items worth up to AED 10,000", () => {
    expect(NEW_SELLER_LIMITS.maxListingValueAed).toBe(10_000);
  });

  it("needs an ID-verified account for shop orders from AED 55,000", () => {
    expect(SHOP_TIER2_MAX_AED).toBe(55_000);
  });
});
