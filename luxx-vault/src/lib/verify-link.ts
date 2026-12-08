/** The one-tap button in the confirmation email: opens the code page with the email and code filled in. */
export function verifyLink(baseUrl: string, email: string, code: string): string {
  const params = new URLSearchParams({ email, code });
  return `${baseUrl.replace(/\/$/, "")}/verify-email?${params.toString().replace(/\+/g, "%20")}`;
}
