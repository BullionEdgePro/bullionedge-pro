/**
 * Email codes exist on this site for one thing only: confirming a new
 * account's email. The library behind them can also sign people in, reset
 * passwords and change emails by code; those would skip the password and
 * two-step check, so they are switched off, and a confirmed account never
 * gets (or can use) a code.
 */
const SEND = "/email-otp/send-verification-otp";
const VERIFY = "/email-otp/verify-email";

/** Code routes the site doesn't use: they answer 404. */
export const DISABLED_OTP_PATHS = [
  "/sign-in/email-otp",
  "/email-otp/check-verification-otp",
  "/email-otp/request-password-reset",
  "/forget-password/email-otp",
  "/email-otp/reset-password",
  "/email-otp/request-email-change",
  "/email-otp/change-email",
];

export type OtpDecision = "allow" | "skip" | "wrong_type" | "already_verified";

/**
 * What to do with a code request. "skip" answers success without sending
 * (the same answer an unknown email gets, so nobody learns who has an account).
 */
export function emailOtpDecision(path: string, body: { type?: unknown }, user: { emailVerified: boolean } | null): OtpDecision {
  if (path === SEND) {
    if (body.type !== "email-verification") return "wrong_type";
    return user?.emailVerified ? "skip" : "allow";
  }
  if (path === VERIFY) return user?.emailVerified ? "already_verified" : "allow";
  return "allow";
}
