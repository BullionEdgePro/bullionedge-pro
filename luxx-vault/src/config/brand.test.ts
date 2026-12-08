import { describe, expect, it } from "vitest";
import { brand } from "./brand";

describe("brand", () => {
  it("is Orvane Golds & Diamonds in Dubai", () => {
    expect(brand.publicName).toBe("Orvane Golds & Diamonds");
    expect(brand.logoTagline).toBe("Golds & Diamonds");
    expect(brand.siteName).toBe("Orvane");
    expect(brand.location).toEqual({ city: "Dubai", country: "United Arab Emirates" });
    expect(brand.domain).toBe("orvanegold.vercel.app");
  });

  it("has the Dubai contact details", () => {
    expect(brand.contact.email.value).toBe("orvanegold@gmail.com");
    expect(brand.contact.phone).toEqual({ display: "+971 56 758 4469", e164: "+971567584469" });
    expect(brand.contact.whatsappUrl).toBe("https://wa.me/971567584469");
  });

  it("keeps the owner, legal name and address empty until supplied", () => {
    for (const f of [brand.owner, brand.legalName, brand.address]) expect(f).toEqual({ value: "", confirm: true });
  });

  it("carries nothing of the old business", () => {
    expect(JSON.stringify(brand)).not.toMatch(/luxx|antipolo|ongpin|facebook|\+63|09\d{2}/i);
  });
});
