import { describe, expect, it } from "vitest";
import { LOGO_CID, inlineLogo, logoUrl } from "./email-logo";

const base = "https://orvanegold.vercel.app";
const png = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";

describe("inlineLogo", () => {
  it("points the logo at the copy inside the email, so it shows when web images are blocked", () => {
    const html = `<table><img src="${logoUrl(base)}" width="44"></table>`;
    const out = inlineLogo(html, base, png);
    expect(out.html).toBe(`<table><img src="cid:${LOGO_CID}" width="44"></table>`);
    expect(out.attachments).toEqual([{ filename: "orvane.png", content: png, contentType: "image/png", cid: LOGO_CID }]);
  });

  it("attaches nothing when the email has no logo", () => {
    const out = inlineLogo("<p>hi</p>", base, png);
    expect(out).toEqual({ html: "<p>hi</p>", attachments: [] });
  });

  it("finds the logo whether or not the site address ends in a slash", () => {
    expect(logoUrl(`${base}/`)).toBe(logoUrl(base));
  });
});
