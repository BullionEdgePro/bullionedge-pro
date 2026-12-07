import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { Lockup } from "@/components/brand/logo";
import { brand, shown } from "@/config/brand";

const COLUMNS = [
  {
    title: "Marketplace",
    links: [
      { href: "/marketplace", label: "Browse items for sale" },
      { href: "/marketplace?tab=wanted", label: "Wanted requests" },
      { href: "/marketplace/sell", label: "List an item" },
      { href: "/marketplace/wanted/new", label: "Post what you want" },
      { href: "/account/verification", label: "Get verified" },
    ],
  },
  {
    title: "Prices and tools",
    links: [
      { href: "/prices", label: "Today's gold prices" },
      { href: "/tools", label: "Gold value calculator" },
      { href: "/tools/hallmark", label: "Hallmark reader" },
      { href: "/sell", label: "Sell to Orvane" },
      { href: "/install", label: "Get the app (Android, iPhone)" },
    ],
  },
  {
    title: "The house",
    links: [
      { href: "/terms", label: "Terms" },
      { href: "/privacy", label: "Privacy" },
    ],
  },
] as const;

/** Closes every public page. */
export function SiteFooter() {
  const year = new Date().getFullYear();
  const email = shown(brand.contact.email);
  const address = shown(brand.address);
  return (
    <footer className="border-t border-line bg-surface-sunk">
      <div className="mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-8 lg:grid-cols-[1.2fr_repeat(3,1fr)]">
        <div>
          <Lockup layout="stacked" emblemClassName="size-14" />
          <p className="mt-4 max-w-xs text-sm text-muted">{brand.tagline.en}</p>
          <address className="mt-6 grid gap-1 text-sm not-italic text-muted">
            <span>{address ?? `${brand.location.city}, ${brand.location.country}`}</span>
            <a href={brand.contact.whatsappUrl} target="_blank" rel="noreferrer noopener" className="text-gold hover:text-champagne">
              WhatsApp {brand.contact.phone.display}
            </a>
            <a href={`tel:${brand.contact.phone.e164}`} className="hover:text-champagne">
              Call {brand.contact.phone.display}
            </a>
            {email ? (
              <a href={`mailto:${email}`} className="hover:text-champagne">
                {email}
              </a>
            ) : null}
          </address>
        </div>

        {COLUMNS.map((col) => (
          <nav key={col.title} aria-label={col.title}>
            <h2 className="font-display text-xs uppercase tracking-[0.28em] text-gold">{col.title}</h2>
            <ul className="mt-4 space-y-0.5 text-sm">
              {col.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="inline-block py-1.5 text-muted transition-colors hover:text-champagne">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>

      {/* Brief §7 trust centre, in brief: the most common scam is someone pretending to be the shop. */}
      <div className="border-t border-line">
        <div className="mx-auto flex max-w-7xl items-start gap-3 px-4 py-5 text-sm text-muted sm:px-8">
          <ShieldCheck className="mt-0.5 size-4 shrink-0 text-champagne" aria-hidden />
          <p>
            {brand.siteName} will never ask you to pay outside this site, and only ever messages you from{" "}
            {brand.contact.phone.display}. If someone else does, report it before you send anything.
          </p>
        </div>
      </div>

      <div className="border-t border-line">
        <p className="mx-auto max-w-7xl px-4 py-6 text-xs text-muted sm:px-8">
          © {year} {shown(brand.legalName) ?? brand.publicName}. {brand.location.city}, {brand.location.country}.
        </p>
      </div>
    </footer>
  );
}
