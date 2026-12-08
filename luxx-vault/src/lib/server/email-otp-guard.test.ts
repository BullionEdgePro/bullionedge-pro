import { describe, expect, it } from "vitest";
import { DISABLED_OTP_PATHS, emailOtpDecision } from "./email-otp-guard";

const SEND = "/email-otp/send-verification-otp";
const VERIFY = "/email-otp/verify-email";
const unconfirmed = { emailVerified: false };
const confirmed = { emailVerified: true };

describe("emailOtpDecision", () => {
  it("lets an unconfirmed account get and use a confirmation code", () => {
    expect(emailOtpDecision(SEND, { type: "email-verification" }, unconfirmed)).toBe("allow");
    expect(emailOtpDecision(VERIFY, {}, unconfirmed)).toBe("allow");
  });

  it("never signs a confirmed account in by email code (that would skip the password and two-step check)", () => {
    expect(emailOtpDecision(SEND, { type: "email-verification" }, confirmed)).toBe("skip");
    expect(emailOtpDecision(VERIFY, {}, confirmed)).toBe("already_verified");
  });

  it("answers the same for unknown emails, so nobody can learn who has an account", () => {
    expect(emailOtpDecision(SEND, { type: "email-verification" }, null)).toBe("allow");
  });

  it("only sends confirmation codes, never sign-in or password-reset codes", () => {
    expect(emailOtpDecision(SEND, { type: "sign-in" }, unconfirmed)).toBe("wrong_type");
    expect(emailOtpDecision(SEND, { type: "forget-password" }, confirmed)).toBe("wrong_type");
    expect(emailOtpDecision(SEND, {}, null)).toBe("wrong_type");
  });

  it("leaves every other path alone", () => {
    expect(emailOtpDecision("/sign-in/email", {}, confirmed)).toBe("allow");
  });

  it("switches off the code routes the site doesn't use", () => {
    for (const p of ["/sign-in/email-otp", "/email-otp/reset-password", "/forget-password/email-otp", "/email-otp/request-password-reset", "/email-otp/check-verification-otp", "/email-otp/request-email-change", "/email-otp/change-email"]) {
      expect(DISABLED_OTP_PATHS).toContain(p);
    }
    expect(DISABLED_OTP_PATHS).not.toContain(SEND);
    expect(DISABLED_OTP_PATHS).not.toContain(VERIFY);
  });
});
