/**
 * UAE mobile numbers (Tier 2 phone check). Pure functions, safe on the
 * client (as-you-type hints) and the server (the only place that decides).
 *
 * Accepted input, with any spaces, dashes, dots or brackets:
 *   0567584469 · 567584469 · 971567584469 · +971567584469 · 00971567584469 · +971 (56) 758-4469
 * Canonical form is E.164: +9715XXXXXXXX (always 13 characters). Landlines (04…, 02…) take no SMS, so they are refused.
 */

const E164_UAE_MOBILE = /^\+9715\d{8}$/;

/** E.164 (+9715XXXXXXXX), or null when the input is not a UAE mobile number. */
export function normalizeUaeMobile(input: string | null | undefined): string | null {
  if (!input) return null;
  const trimmed = input.trim();
  // Only separators people actually type; anything else (letters, extensions) is rejected.
  if (!/^\+?[\d\s\-.()]+$/.test(trimmed)) return null;
  const plus = trimmed.startsWith("+");
  const digits = trimmed.replace(/\D/g, "");
  let national: string | null = null;
  if (plus) {
    if (digits.startsWith("971") && digits.length === 12) national = digits.slice(3);
  } else if (digits.startsWith("00971") && digits.length === 14) {
    national = digits.slice(5);
  } else if (digits.startsWith("971") && digits.length === 12) {
    national = digits.slice(3);
  } else if (digits.startsWith("0") && digits.length === 10) {
    national = digits.slice(1);
  } else if (digits.length === 9) {
    national = digits;
  }
  if (!national) return null;
  const e164 = `+971${national}`;
  return E164_UAE_MOBILE.test(e164) ? e164 : null;
}

export function isUaeMobile(input: string | null | undefined): boolean {
  return normalizeUaeMobile(input) !== null;
}

/** +971 56 758 4469, for showing a number back to its owner. */
export function formatUaeMobile(e164: string): string {
  if (!E164_UAE_MOBILE.test(e164)) return e164;
  const n = e164.slice(4);
  return `+971 ${n.slice(0, 2)} ${n.slice(2, 5)} ${n.slice(5)}`;
}

/** +971 5• ••• 4469, for staff screens and messages where the full number isn't needed. */
export function maskUaeMobile(e164: string | null | undefined): string {
  if (!e164 || !E164_UAE_MOBILE.test(e164)) return "—";
  return `+971 5• ••• ${e164.slice(-4)}`;
}
