import { describe, expect, it } from "vitest";
import { ADDRESS_PROOF_KINDS, BUSINESS_REG_KINDS, ID_TYPES, idTypeLabel, PAYOUT_KINDS } from "./kyc";

describe("identity papers accepted in the UAE", () => {
  it("leads with the Emirates ID", () => {
    expect(ID_TYPES[0].value).toBe("emirates_id");
    expect(idTypeLabel("emirates_id")).toBe("Emirates ID");
  });

  it("accepts a passport, a UAE driving licence and a GCC national ID", () => {
    expect(ID_TYPES.map((t) => t.value)).toEqual(["emirates_id", "passport", "uae_driving_licence", "gcc_id"]);
  });

  it("takes UAE proof of address and a trade licence", () => {
    expect(ADDRESS_PROOF_KINDS.map((k) => k.value)).toEqual(["utility_bill", "tenancy_contract", "bank_statement"]);
    expect(BUSINESS_REG_KINDS.map((k) => k.value)).toEqual(["trade_licence", "free_zone_licence"]);
  });

  it("pays sellers into a UAE bank account only", () => {
    expect(PAYOUT_KINDS.map((k) => k.value)).toEqual(["bank"]);
  });

  it("names nothing Philippine", () => {
    const text = JSON.stringify({ ID_TYPES, ADDRESS_PROOF_KINDS, BUSINESS_REG_KINDS, PAYOUT_KINDS });
    expect(text).not.toMatch(/philippin|philsys|barangay|\bdti\b|\bsec\b|\bbir\b|gcash|maya|sss|lto/i);
  });
});
