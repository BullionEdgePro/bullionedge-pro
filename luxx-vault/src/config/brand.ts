/**
 * Single source of truth for business facts. Anything marked `confirm: true`
 * must be supplied or checked by the owner before it is shown: an empty value
 * with `confirm: true` stays hidden everywhere.
 *
 * Never put bank account numbers here or anywhere in the UI.
 */

type Confirmable<T> = { value: T; confirm: boolean };

export const brand = {
  publicName: "Orvane Gold and Diamonds",
  /** Short name for tight spaces (tab titles, the app name). */
  siteName: "Orvane",
  /** As written under the logo. */
  logoTagline: "Gold and Diamonds",
  tagline: {
    en: "Dubai gold, priced in the open.",
  },
  /** The new owner (December 2026). Hidden until supplied. */
  owner: { value: "", confirm: true } as Confirmable<string>,
  legalName: { value: "", confirm: true } as Confirmable<string>,
  address: { value: "", confirm: true } as Confirmable<string>,
  location: { city: "Dubai", country: "United Arab Emirates" },
  /** The free Vercel address; no custom domain yet. */
  domain: "orvanegold.vercel.app",
  contact: {
    email: { value: "orvanegold@gmail.com", confirm: false } as Confirmable<string>,
    phone: { display: "+971 56 758 4469", e164: "+971567584469" },
    /** Opens a chat with the business's WhatsApp number. */
    whatsappUrl: "https://wa.me/971567584469",
  },
} as const satisfies Record<string, unknown>;

/** A confirmable value, or null while it is empty or still awaiting the owner. */
export function shown<T>(field: Confirmable<T>): T | null {
  if (field.confirm) return null;
  if (typeof field.value === "string" && !field.value.trim()) return null;
  return field.value;
}

export type { Confirmable };
