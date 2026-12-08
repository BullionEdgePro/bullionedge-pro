import { safeNext as safeSitePath } from "@/lib/safe-next";

export const CODE_LENGTH = 6;
export const DEFAULT_NEXT = "/account?welcome=1";

/** The code's digits, however it was typed or pasted ("482 917", "Your code: 482917"), at most six. */
export function codeDigits(raw: string): string {
  return raw.replace(/\D/g, "").slice(0, CODE_LENGTH);
}

/** Where to go after confirming: a path on this site, never another site. */
export function safeNext(raw: string | null | undefined): string {
  return safeSitePath(raw, DEFAULT_NEXT);
}

/**
 * The boxes after something lands in box `index`: one typed digit (also over
 * an existing one), a cleared box, or a whole pasted or suggested code.
 * `focus` is the box to move to.
 */
export function nextDigits(current: readonly string[], index: number, raw: string): { digits: string[]; focus: number } {
  const clean = raw.replace(/\D/g, "");
  const digits = [...current];
  const last = CODE_LENGTH - 1;

  // Typing over a filled box gives two digits: the old one and the new one, in either order.
  if (clean.length === 2 && current[index]) {
    digits[index] = clean[0] === current[index] ? clean[1]! : clean[0]!;
    return { digits, focus: Math.min(index + 1, last) };
  }
  if (clean.length > 1) {
    const code = codeDigits(clean);
    for (let i = 0; i < CODE_LENGTH; i++) digits[i] = code[i] ?? "";
    return { digits, focus: Math.min(code.length, last) };
  }
  digits[index] = clean;
  return { digits, focus: clean ? Math.min(index + 1, last) : index };
}
