import { describe, expect, it } from "vitest";
import { detectScam, knownFlags, SCAM_FLAG_COPY } from "./scam-detect";

const flags = (text: string) => detectScam(text).flags;

describe("detectScam: phone numbers", () => {
  it.each([
    "call me 0567584469",
    "056 758 4469",
    "056-758-4469",
    "056.758.4469",
    "(056) 758 4469",
    "+971 56 758 4469",
    "+971567584469",
    "00971 56 758 4469",
    "971 50 123 4567",
    "my number is 56 758 4469",
    "0 5 6 7 5 8 4 4 6 9",
    "zero five six seven five eight four four six nine",
  ])("flags %s", (text) => {
    expect(flags(text)).toContain("phone_number");
  });

  it.each([
    "It's 18K, 12.4 grams, asking AED 75,000",
    "Weight is 12.45 g and the receipt is dated 2024-05-12",
    "Aramex tracking 123456789012 sent today",
    "Landline 04 321 1234 for the store",
    "Price 150000 fixed",
  ])("does not flag %s", (text) => {
    expect(flags(text)).not.toContain("phone_number");
  });
});

describe("detectScam: bank and e-wallet accounts", () => {
  it.each([
    "Emirates NBD account 1012 3456 7890",
    "Send to ADCB acct no. 1234-5678-90",
    "Mashreq 019-1-23456789-0",
    "FAB savings 200012345678",
    "my IBAN is AE07 0331 2345 6789 0123 456",
    "AE070331234567890123456",
    "Wio 0567584469 under Maria",
  ])("flags %s", (text) => {
    expect(flags(text)).toContain("bank_account");
  });

  it("does not flag a tracking number with no bank word nearby", () => {
    expect(flags("Aramex tracking 830012345678, arriving Friday")).not.toContain("bank_account");
  });

  it("does not flag the word account without a number", () => {
    expect(flags("I'll check my account later")).toEqual([]);
  });
});

describe("detectScam: off-platform payment", () => {
  it.each([
    "send to my GCash na lang",
    "Send mo na lang sa gcash ko",
    "gcash ko na lang para mabilis",
    "Can you pay outside the platform? cheaper",
    "pay me directly and I'll ship",
    "deposit first to reserve",
    "reservation fee muna po",
    "bayad muna bago ko ipadala",
    "Bayaran mo muna",
    "padala mo na lang ang pera",
    "padala muna",
    "pay upfront please",
    "let's skip the escrow",
    "wag na ang platform, diretso na lang sa akin",
    "via Palawan Express",
    "transfer the payment to my bank",
    "send it through Al Ansari Exchange",
    "pay me on Western Union instead",
    "transfer the money to my Emirates NBD",
    "just do a cash deposit at the CDM",
  ])("flags %s", (text) => {
    expect(flags(text)).toContain("off_platform_payment");
  });

  it.each([
    "I'll pay through the protected hold now",
    "I'll send it tomorrow via Aramex",
    "Payment held, shipping tomorrow",
    "Can we meet at the Gold Souk branch for testing?",
  ])("does not flag %s", (text) => {
    expect(flags(text)).not.toContain("off_platform_payment");
  });
});

describe("detectScam: links and outside contact", () => {
  it.each([
    "check https://example.com/deal",
    "see www.gold-deals.net",
    "m.me/goldseller",
    "wa.me/971567584469",
    "t.me/golddeals",
    "add me on Facebook",
    "pm mo ako sa messenger",
    "message me on WhatsApp",
    "my viber is the same",
    "viber na lang tayo",
    "text mo na lang ako",
    "goldshop.ph has more",
    "dubaigold.ae has the same chain",
  ])("flags %s", (text) => {
    expect(flags(text)).toContain("external_link");
  });

  it("does not flag links to Orvane itself", () => {
    expect(flags("here it is: https://orvanegold.vercel.app/marketplace/LX-4F7K2")).not.toContain("external_link");
  });

  it("does not flag an ordinary sentence mentioning Facebook", () => {
    expect(flags("I saw your shop on the Facebook live last week")).not.toContain("external_link");
  });
});

describe("detectScam: pressure tactics", () => {
  it.each([
    "Today only at this price",
    "many buyers waiting, decide now",
    "Maraming nag-iinquire po",
    "someone else is interested",
    "last piece!",
    "first come first served",
    "price valid until 5pm",
    "hurry, going fast",
    "mauunahan ka",
  ])("flags %s", (text) => {
    expect(flags(text)).toContain("pressure");
  });

  it.each(["No hurry, take your time", "Take a few days to decide", "It's the last day I'm in Deira? no, just kidding"])(
    "does not flag %s",
    (text) => {
      expect(flags(text)).not.toContain("pressure");
    },
  );
});

describe("detectScam: combined and clean", () => {
  it("returns every distinct flag once, in a stable order", () => {
    const r = detectScam("Today only! Send to my bank account 056 758 4469 or text me, www.deal.ae");
    expect(r.flags).toEqual(["phone_number", "bank_account", "off_platform_payment", "external_link", "pressure"]);
    expect(r.matches).toHaveLength(5);
    expect(r.matches[0]?.text).toMatch(/056/);
  });

  it("leaves an ordinary trading message alone", () => {
    expect(flags("Hi! Is the 18K Saudi chain still available? Can you share a photo of the hallmark?")).toEqual([]);
    expect(flags("Sure, 12.4 g on my scale. Open to AED 80,000.")).toEqual([]);
  });

  it("names no Philippine wallet in the warning people see", () => {
    expect(SCAM_FLAG_COPY.bank_account.body).not.toMatch(/gcash|maya/i);
  });

  it("copes with empty input", () => {
    expect(flags("")).toEqual([]);
  });

  it("narrows stored strings to known flags", () => {
    expect(knownFlags(["pressure", "nonsense", "phone_number"])).toEqual(["phone_number", "pressure"]);
  });
});
