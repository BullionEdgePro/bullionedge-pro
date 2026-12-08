import { brand } from "@/config/brand";

export interface Sender {
  name: string;
  address: string;
}

/**
 * The address comes from EMAIL_FROM; the name always comes from the brand, so
 * a rename never waits on a hosting setting.
 */
export function senderFrom(emailFrom: string): Sender {
  const angled = emailFrom.match(/<([^>]+)>/);
  return { name: brand.publicName, address: (angled ? angled[1]! : emailFrom).trim() };
}

/** `"Name" <address>`, with the name quoted so characters like & are safe. */
export function fromLine({ name, address }: Sender): string {
  return `"${name.replace(/["\\]/g, "\\$&")}" <${address}>`;
}
