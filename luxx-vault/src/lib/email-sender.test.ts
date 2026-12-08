import { describe, expect, it } from "vitest";
import { brand } from "@/config/brand";
import { fromLine, senderFrom } from "./email-sender";

describe("senderFrom", () => {
  it("always signs mail with the shop's current name, whatever name the setting still carries", () => {
    expect(senderFrom("Orvane Gold and Diamonds <orvanegold@gmail.com>")).toEqual({ name: brand.publicName, address: "orvanegold@gmail.com" });
  });

  it("takes a bare address too", () => {
    expect(senderFrom(" orvanegold@gmail.com ")).toEqual({ name: brand.publicName, address: "orvanegold@gmail.com" });
  });

  it("writes a From line with the name quoted, so the & is safe", () => {
    expect(fromLine({ name: "Orvane Golds & Diamonds", address: "orvanegold@gmail.com" })).toBe('"Orvane Golds & Diamonds" <orvanegold@gmail.com>');
    expect(fromLine({ name: 'Say "hi"', address: "a@b.co" })).toBe('"Say \\"hi\\"" <a@b.co>');
  });
});
