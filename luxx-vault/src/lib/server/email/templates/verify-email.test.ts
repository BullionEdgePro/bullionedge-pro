import { render } from "@react-email/components";
import { createElement } from "react";
import { describe, expect, it } from "vitest";
import { LOGO_CID, inlineLogo } from "@/lib/email-logo";
import { VerifyEmail } from "./verify-email";

const props = { code: "482917", url: "https://orvanegold.vercel.app/verify-email?email=m%40x.com&code=482917", baseUrl: "https://orvanegold.vercel.app" };

describe("VerifyEmail", () => {
  it("shows the code, the one-tap button and how to copy", async () => {
    const html = await render(createElement(VerifyEmail, props));
    expect(html).toContain("482917");
    expect(html).toContain(props.url.replace(/&/g, "&amp;"));
    expect(html).toContain("Press and hold");
    expect(html).toContain("Confirm with one tap");
  });

  it("carries the logo the sender swaps for the copy inside the email", async () => {
    const html = await render(createElement(VerifyEmail, props));
    const out = inlineLogo(html, props.baseUrl, "png");
    expect(out.attachments).toHaveLength(1);
    expect(out.html).toContain(`src="cid:${LOGO_CID}"`);
    expect(out.html).not.toContain("/icons/icon-192.png");
  });

  it("keeps the code in the plain-text version", async () => {
    const text = await render(createElement(VerifyEmail, props), { plainText: true });
    expect(text).toMatch(/your code[^0-9]*482917/i);
  });
});
