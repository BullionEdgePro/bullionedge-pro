import { brand } from "@/config/brand";
import { WhatsAppGlyph } from "./whatsapp-glyph";

/**
 * The floating WhatsApp button: a chat with Orvane from any page that has the header.
 * On phones it rides just above the bottom bar; it sits below the Buy / Sell sheets
 * (z-[34] < z-[35]) and steps aside while one is open (`html[data-sheet-open]`,
 * set by the mobile tab bar). Never printed. The entrance is skipped under reduced motion.
 */
export function WhatsAppButton() {
  return (
    <a
      href={brand.contact.whatsappUrl}
      target="_blank"
      rel="noopener"
      aria-label="Chat with us on WhatsApp"
      title="Chat with us on WhatsApp"
      className="fixed right-4 bottom-[calc(4.75rem+env(safe-area-inset-bottom))] z-[34] grid size-14 place-items-center rounded-full bg-champagne text-velvet shadow-[0_18px_40px_-14px_rgb(0_0_0/0.9),0_0_0_1px_rgb(255_255_255/0.18)_inset] transition-transform duration-300 ease-(--ease-vault) hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-champagne motion-safe:animate-[lx-rise_0.5s_var(--ease-vault)_0.6s_both] lg:bottom-6 print:hidden [html[data-sheet-open]_&]:hidden"
    >
      <WhatsAppGlyph className="size-7" />
    </a>
  );
}
