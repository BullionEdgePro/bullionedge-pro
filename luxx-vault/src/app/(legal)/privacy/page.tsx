import type { Metadata } from "next";
import { DraftNotice } from "@/components/site/draft-notice";
import { brand, shown } from "@/config/brand";
import { POLICY_VERSION } from "@/lib/server/policy";

export const metadata: Metadata = { title: "Privacy Notice" };

export default function PrivacyPage() {
  const address = shown(brand.address);
  return (
    <article>
      <h1 className="text-4xl">Privacy Notice</h1>
      <p className="text-sm text-muted">Last updated 8 December 2026 · Version {POLICY_VERSION}</p>
      <div className="mt-6"><DraftNotice /></div>

      <p>
        {shown(brand.legalName) ?? brand.publicName} (&ldquo;{brand.siteName}&rdquo;, &ldquo;we&rdquo;) runs this website from {brand.location.city},{" "}
        {brand.location.country}. We handle your personal data under UAE Federal Decree-Law No. 45 of 2021 on the Protection of Personal Data (the
        &ldquo;PDPL&rdquo;).
      </p>

      <h2>What we collect</h2>
      <ul>
        <li>Account details: your name, email address and password (stored only as a one-way Argon2id hash).</li>
        <li>Security records: when and from which device and network address you sign in, and the security settings you turn on.</li>
        <li>Your consents: what you agreed to, when, and from where.</li>
        <li>Orders and trades: what you buy or sell, how you pay, the bank transfer receipts you upload, and your delivery address.</li>
        <li>Later, when you choose to verify: your mobile number, government ID and a selfie check. ID images and face data are sensitive personal data and are asked for separately, with their own consent.</li>
      </ul>

      <h2>Why we use it</h2>
      <ul>
        <li>To create and protect your account, and to stop fraud and scams on the marketplace.</li>
        <li>To process orders, payments, deliveries and after-sales service.</li>
        <li>
          To meet legal duties. Dealers in precious metals and stones are designated non-financial businesses under UAE Federal Decree-Law No. 20 of 2018
          on Anti-Money Laundering and Combating the Financing of Terrorism and its implementing regulations, so we must check who our customers are and
          keep records.
        </li>
        <li>To send you offers and price alerts, only if you said yes. You can stop these at any time.</li>
      </ul>

      <h2>Identity checks</h2>
      <p>
        When you verify your identity, we check your mobile number, your government ID and a selfie against that ID. We use these only to confirm who
        you are and to meet anti-money-laundering rules. Some of these checks may run in test mode: where they do, the page says so, no text message is
        sent and no identity or face check is made.
      </p>

      <h2>Who we share it with</h2>
      <p>
        Only service providers who help us run {brand.siteName} (hosting, email delivery, payments, identity checks and couriers), under contracts that
        protect your data, and UAE government authorities when the law requires it. We never sell your personal data.
      </p>
      <p>
        Some of these providers may store or process data outside the United Arab Emirates. We only send data abroad where the PDPL allows it.
      </p>

      <h2>How long we keep it</h2>
      <p>
        As long as your account is open, then only as long as the law requires. Identity documents and the records of your identity checks are kept for
        as long as UAE anti-money-laundering rules require, then deleted.
      </p>

      <h2>Your rights</h2>
      <p>
        Under the PDPL you can ask to see, correct, download or delete your data, ask us to limit or stop using it, object to its use, or withdraw
        consent. Some data we must keep by law, even if you ask us to delete it. You can also complain to the UAE Data Office.
      </p>

      <h2>Contact us about your data</h2>
      <p>
        Email: {brand.contact.email.value}
        {address ? ` · ${address}` : ""}
      </p>
    </article>
  );
}
