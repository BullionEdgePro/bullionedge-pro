import "server-only";
import { render } from "@react-email/components";
import type { ReactElement } from "react";
import { env } from "../env";
import { emailProvider } from "./provider";
import { ResetPassword } from "./templates/reset-password";
import { SecurityAlert } from "./templates/security-alert";
import { VerifyEmail } from "./templates/verify-email";
import { verifyLink } from "@/lib/verify-link";

async function deliver(to: string, subject: string, element: ReactElement) {
  const [html, text] = await Promise.all([render(element), render(element, { plainText: true })]);
  await emailProvider().send({ to, subject, html, text });
}

const base = () => env().BETTER_AUTH_URL.replace(/\/$/, "");

/** The sign-up confirmation: the code in the subject and body, and a one-tap button to the code page. */
export function sendVerificationCode(to: string, code: string) {
  return deliver(to, `Your Orvane code: ${code}`, <VerifyEmail code={code} url={verifyLink(base(), to, code)} baseUrl={base()} />);
}

export function sendPasswordResetEmail(to: string, name: string, url: string) {
  return deliver(to, "Reset your Orvane password", <ResetPassword name={name} url={url} baseUrl={base()} />);
}

export function sendSecurityAlert(to: string, name: string, title: string, lines: string[]) {
  return deliver(to, title, <SecurityAlert name={name} title={title} lines={lines} baseUrl={base()} />);
}
