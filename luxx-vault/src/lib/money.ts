import { CURRENCY } from "@/config/currency";

const whole = new Intl.NumberFormat(CURRENCY.locale, { style: "currency", currency: CURRENCY.code, maximumFractionDigits: 0 });
const withCents = new Intl.NumberFormat(CURRENCY.locale, {
  style: "currency",
  currency: CURRENCY.code,
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** "AED 1,234.50" (with cents) or "AED 1,235". Intl puts a no-break space after the code; we use a plain one. */
export function formatAed(value: number, cents = false): string {
  return (cents ? withCents : whole).format(value).replace(/ /g, " ");
}

/** A plain number in the site's locale, e.g. "1,234.5" (for inputs and tables). */
export function formatNumber(value: number, options: Intl.NumberFormatOptions = {}): string {
  return new Intl.NumberFormat(CURRENCY.locale, options).format(value);
}
