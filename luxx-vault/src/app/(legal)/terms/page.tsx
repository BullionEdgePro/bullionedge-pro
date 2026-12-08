import type { Metadata } from "next";
import Link from "next/link";
import { DraftNotice } from "@/components/site/draft-notice";
import { brand, shown } from "@/config/brand";
import { POLICY_VERSION } from "@/lib/server/policy";

export const metadata: Metadata = { title: "Terms" };

export default function TermsPage() {
  const legalName = shown(brand.legalName);
  const address = shown(brand.address);
  return (
    <article>
      <h1 className="text-4xl">Terms</h1>
      <p className="text-sm text-muted">Last updated 8 December 2026 · Version {POLICY_VERSION}</p>
      <div className="mt-6"><DraftNotice /></div>

      <p>
        These terms apply when you use the {brand.siteName} website, operated by {legalName ?? brand.publicName}, a gold and diamond business based in{" "}
        {brand.location.city}, {brand.location.country}. By creating an account or placing an order, you agree to them.
      </p>
      {legalName && <p>Registered name: {legalName}</p>}
      {address && <p>Address: {address}</p>}

      <h2>Your account</h2>
      <ul>
        <li>You must be 18 or older and give true information about yourself.</li>
        <li>Keep your password and one-time codes private. {brand.siteName} will never ask for them.</li>
        <li>One person, one account. Accounts found to be duplicated, shared or used for fraud may be suspended.</li>
      </ul>

      <h2>Buying from {brand.siteName}</h2>
      <p>
        Prices are in UAE dirhams (AED). Prices for gold follow the live market and are confirmed at checkout. Product weights, karats and certificates are
        stated on each item.
      </p>

      <h2>Paying</h2>
      <p>You can pay in one of these ways, where offered at checkout:</p>
      <ul>
        <li>Bank transfer: pay to the account shown at checkout, then upload your transfer receipt. Your order goes ahead once our staff have confirmed the payment arrived.</li>
        <li>Pay in store: pay when you visit us in {brand.location.city}.</li>
        <li>Cash on delivery: pay the courier when your order arrives, up to the limit shown at checkout.</li>
      </ul>

      <h2>Delivery and collection</h2>
      <p>
        We deliver by courier within the United Arab Emirates, or you can collect your order in store. We don&apos;t ship outside the UAE.
      </p>

      <h2>Identity checks</h2>
      <p>
        Dealers in precious metals and stones are designated non-financial businesses under UAE anti-money-laundering law (Federal Decree-Law No. 20 of
        2018 on Anti-Money Laundering and Combating the Financing of Terrorism, and its implementing regulations). This means we must know who we deal
        with. Before you can buy or sell on the marketplace, and for larger shop orders (checkout tells you when), we ask you to verify your identity. We keep what you give us for as
        long as that law requires, then delete it. Our <Link href="/privacy" className="text-gold underline-offset-2 hover:underline">Privacy Notice</Link> explains how.
      </p>

      <h2>The marketplace</h2>
      <p>
        Buying and selling between members is open only to identity-verified accounts. Listings must be honest about metal, purity and weight, and
        payment must stay on the platform. Scams, stolen goods and fake items are banned and reported to the UAE authorities.
      </p>
      <p>
        Listing is free. When a sale between members completes on {brand.siteName}, the seller pays {brand.siteName} a fee in AED on the sale price, at the
        rate shown when listing and on the trade page, within the days stated there. While a fee is past due, the seller can&rsquo;t list, renew or make
        offers; trades already under way carry on. Finishing a deal outside the platform to avoid the fee breaks these terms.
      </p>

      <h2>Features in test mode</h2>
      <p>
        Some parts of {brand.siteName} may run in test mode: text-message codes, identity and face checks, the payment hold on member trades, and Viber and
        Messenger alerts. Where a feature is in test mode, the page says so. In test mode no text message is sent, no identity check is made and no money
        moves.
      </p>

      <h2>Governing law</h2>
      <p>
        These terms are governed by the laws of the United Arab Emirates as applied in the Emirate of Dubai. Any dispute about them goes to the courts of
        Dubai. Dates and times on {brand.siteName} are Dubai time (UTC+4).
      </p>

      <h2>Changes</h2>
      <p>If these terms change, we&apos;ll tell you before the new version applies to you.</p>

      <h2>Contact us</h2>
      <p>
        Email: {brand.contact.email.value} · Phone: {brand.contact.phone.display} ·{" "}
        <a href={brand.contact.whatsappUrl} className="text-gold underline-offset-2 hover:underline" target="_blank" rel="noopener noreferrer">WhatsApp</a>
      </p>
    </article>
  );
}
