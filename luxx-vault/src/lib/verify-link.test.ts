import { describe, expect, it } from "vitest";
import { verifyLink } from "./verify-link";

describe("verifyLink", () => {
  it("opens the code page with the email and code filled in", () => {
    expect(verifyLink("https://orvanegold.vercel.app", "a+b@x.com", "482917")).toBe("https://orvanegold.vercel.app/verify-email?email=a%2Bb%40x.com&code=482917");
  });

  it("copes with a trailing slash on the site address", () => {
    expect(verifyLink("http://localhost:3000/", "m@x.com", "000123")).toBe("http://localhost:3000/verify-email?email=m%40x.com&code=000123");
  });
});
