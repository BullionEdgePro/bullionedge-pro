const BASE = "https://same-site.invalid";

/**
 * Only allow same-site paths as post-sign-in destinations (no open redirects).
 * The path is resolved the way the browser will resolve it, so tricks like
 * "/\t/evil.example" (the tab is stripped, leaving "//evil.example") are refused.
 */
export function safeNext(value: string | null | undefined, fallback = "/account"): string {
  if (!value || !value.startsWith("/") || value.startsWith("//")) return fallback;
  // Backslashes and control characters (tab, CR, LF…) are rewritten or dropped by URL parsers.
  if (/[\\\u0000-\u001F\u007F]/.test(value)) return fallback;
  let url: URL;
  try {
    url = new URL(value, BASE);
  } catch {
    return fallback;
  }
  if (url.origin !== BASE) return fallback;
  return `${url.pathname}${url.search}${url.hash}`;
}
