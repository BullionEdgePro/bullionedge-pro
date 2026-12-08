export const CODE_LENGTH = 6;
export const DEFAULT_NEXT = "/account?welcome=1";

/** The code's digits, however it was typed or pasted ("482 917", "Your code: 482917"), at most six. */
export function codeDigits(raw: string): string {
  return raw.replace(/\D/g, "").slice(0, CODE_LENGTH);
}

/** Where to go after confirming: a path on this site, never another site. */
export function safeNext(raw: string | null | undefined): string {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//") || raw.startsWith("/\\")) return DEFAULT_NEXT;
  return raw;
}
