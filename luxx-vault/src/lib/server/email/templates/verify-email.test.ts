import { render } from "@react-email/components";
import { createElement } from "react";
import { describe, expect, it } from "vitest";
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

  it("keeps the code in the plain-text version", async () => {
    const text = await render(createElement(VerifyEmail, props), { plainText: true });
    expect(text).toMatch(/your code[^0-9]*482917/i);
  });
});
