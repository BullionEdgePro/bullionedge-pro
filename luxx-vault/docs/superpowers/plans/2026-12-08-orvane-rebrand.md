# Orvane Gold and Diamonds Rebrand Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Turn the Luxx4less site into Orvane Gold and Diamonds: a Dubai business, AED everywhere, official Dubai gold rates, the Solitaire logo, no photos, and a WhatsApp button, on a new empty database at orvanegold.vercel.app.

**Architecture:** Money moves from pesos to dirhams through one currency module and a schema rename (`*Php` → `*Aed`). Dubai gold rates come from a new server-side source that reads the Dubai Jewellery Group rate card. Each reading is stored as its own snapshot and exposed on `Market.goldRates`. All gold valuations go through one function that returns the published rate for the five Dubai karats and interpolates the others. Brand facts stay in `src/config/brand.ts`, and the logo stays in the existing code-drawn pipeline.

**Tech Stack:** Next.js 16.3 (read `node_modules/next/dist/docs` before writing code), React 19, Prisma 7 + PostgreSQL, Better Auth, Tailwind 4, Vitest, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-08-orvane-rebrand-design.md`

## Global Constraints

- Names: public name `Orvane Gold and Diamonds`, site name `Orvane`, package name `orvane`. The folder stays `luxx-vault/`.
- Contact: `orvanegold@gmail.com`, phone and WhatsApp `+971 56 758 4469`, WhatsApp link `https://wa.me/971567584469`. Site URL `https://orvanegold.vercel.app`.
- Owner name, legal name and address are empty with `confirm: true`, and hidden wherever empty.
- Currency `AED`, `Intl.NumberFormat("en-AE", { style: "currency", currency: "AED" })`, so output reads like `AED 1,234.50`. USD peg `3.6725`. Grams per troy ounce `31.1035` (existing constant).
- Dubai karats: 24, 22, 21, 18, 14 at permille 999, 916, 875, 750, 585. Fallback ratios to 24K: 22K 0.9255, 21K 0.8874, 18K 0.7610, 14K 0.5933. Fallback 24K premium over spot: 1.0147.
- Limits:
  - face re-check above AED 6,000;
  - new-seller listing value up to AED 10,000;
  - Tier 3 for shop orders from AED 55,000;
  - layaway minimum AED 1,000;
  - delivery-fee input cap AED 10,000;
  - marketplace fee 3% within 7 days (unchanged).
- No secrets in git. No bank or IBAN numbers in code or public pages. Every mock provider stays labelled test mode. Business facts only in `brand.ts`. No photos of people anywhere.
- No `npx vercel deploy` until Task 10 step 2 is done (new database connected). Pushing to GitHub is safe: the Vercel project has no Git connection.
- Commit messages are plain English and say what changed for people, ending with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- Gate after every task: `npx tsc --noEmit`, `npx eslint .`, `npx vitest run`, all clean.

## Review Focus

1. **The Dubai site changes its page markup or goes down.** The parser must throw, not return zeros or a half-reading. The engine then serves the labelled estimate and never an unlabelled spot price. Covered by tests in Task 3 (missing card, garbled number, out-of-order karats, 24K more than 5% from spot).
2. **A listing or product at a purity that isn't a Dubai karat** (958 hallmark, 20K, legacy 10K) must value from Dubai rates, labelled as an estimate, and never crash or come out as zero. Covered in Task 3 (`goldRateAed` interpolation and below-14K tests).
3. **The WhatsApp button on a 390 px phone with a Buy/Sell sheet open** must not cover the bottom bar or a sheet's buttons, and must keep a 24 px target. Covered in Task 7 (mobile-audit assertion).
4. **Any leftover Luxx4less trace or ₱ sign** in pages, emails, icons or metadata. Covered by the guard test in Task 9, which greps `src/`, `public/` and the email templates.
5. **A UAE phone typed with spaces or a leading 0** (`056 758 4469`, `+971 56 758 4469`, `971567584469`) must normalise to `+971567584469`, and a Philippine number must be refused. Covered in Task 8 (`phone.test.ts`).

---

### Task 1: Fresh local database and green baseline

**Files:**
- Modify: `.env` (local only, git-ignored), setting `DATABASE_URL` to a new local database `orvane` on container `luxx-pg`
- Test: the existing suites

- [ ] **Step 1:** Start `luxx-pg`. Create database `orvane` (`docker exec luxx-pg createdb -U postgres orvane`). Point the local `.env` `DATABASE_URL`/`DATABASE_URL_UNPOOLED` at it, keeping the old database name in a comment.
- [ ] **Step 2:** Run `npx prisma migrate deploy` and then `npm run dev:users`. Expected: all migrations applied, test users created.
- [ ] **Step 3:** Run the gate (`tsc`, `eslint`, `vitest`). Expected: all pass on the untouched code. Record the vitest count (383 expected).
- [ ] **Step 4:** Nothing to commit. The `.env` stays local.

### Task 2: AED everywhere (currency module and schema rename)

**Files:**
- Create: `src/config/currency.ts`, `src/lib/money.ts`, `src/lib/money.test.ts`, `prisma/migrations/20261208120000_currency_aed/migration.sql`
- Modify:
  - `prisma/schema.prisma`: every field containing `Php`/`php` becomes `Aed`/`aed`, e.g. `pricePhp`→`priceAed`, `phpPerGram`→`aedPerGram`, `usdPhp`→`usdAed`, `targetPhpPerGram`→`targetAedPerGram`;
  - `src/lib/pricing.ts`, `src/lib/market.ts`;
  - every file reported by `grep -rlE "Php|php|₱|peso|PHP|en-PH" src scripts e2e --include=*.ts --include=*.tsx` (excluding `src/generated`).
- Delete: `scripts/build-peso-font.ts`, the peso font files under `src/app` or `public/fonts` (wherever `Luxx Peso` is loaded), and its entry in the display font stack.

**Interfaces:**
- Produces:
  - `CURRENCY = { code: "AED", locale: "en-AE", usdPeg: 3.6725 } as const` (`src/config/currency.ts`)
  - `formatAed(value: number, cents?: boolean): string` (`src/lib/money.ts`), which replaces `formatPeso`/`pesoText`
  - `aedPerGram(usdPerOz: number): number`, pure metal (`src/lib/pricing.ts`), which replaces `phpPerGram(usdPerOz, usdPhp)`
  - `meltValueAed(pureAedPerGram, grams, purity)`, which replaces `meltValuePhp`
  - `premiumOverMeltPct(priceAed, meltAed)`
  - `Market.usdAed: number` (always the peg) and `MetalPrice.aedPerGram`

- [ ] **Step 1: Write the failing test** `src/lib/money.test.ts`:
```ts
expect(formatAed(1234.5, true)).toBe("AED 1,234.50");
expect(formatAed(453)).toBe("AED 453");
expect(aedPerGram(3781.17)).toBeCloseTo(446.46, 2);
```
- [ ] **Step 2:** Run `npx vitest run src/lib/money.test.ts`. Expected: FAIL (module missing).
- [ ] **Step 3:** Create `currency.ts` and `money.ts`, and change `pricing.ts` to `aedPerGram`. Normalise the non-breaking space `Intl` puts after "AED" to a normal space, so the output matches the test.
- [ ] **Step 4:** Rename the schema fields. Write `migration.sql` by hand as `ALTER TABLE "<table>" RENAME COLUMN "<old>" TO "<new>";` for each field (table names from the schema's `@@map`). Set `ShopSettings.layawayMinAed @default(1000)`. Run `npx prisma migrate dev` against the local `orvane` database. Expected: the migration applies, and `prisma migrate dev` reports no drift.
- [ ] **Step 5:** Run `npx prisma generate`, then follow `tsc` errors to rename every use, and replace every `Intl` "en-PH"/"PHP" formatter and every `₱` literal with `formatAed` or the word AED. Input parsers that strip `₱` now strip `AED`.
- [ ] **Step 6:** Run `grep -rnE "Php|php|₱|PHP|en-PH|peso" src scripts e2e --include=*.ts --include=*.tsx | grep -v src/generated`. Expected: no output.
- [ ] **Step 7:** Gate passes (update existing tests' expected strings from ₱ to AED).
- [ ] **Step 8: Commit:** "Every price, fee and total is now in dirhams (AED)".

### Task 3: Official Dubai gold rates

**Files:**
- Create:
  - `src/lib/gold-rates.ts` and `src/lib/gold-rates.test.ts`;
  - `src/lib/server/prices/dubai.ts` and `src/lib/server/prices/dubai.test.ts`;
  - `src/lib/server/prices/__fixtures__/dcog-ratecard.html` (only the `<section id="gold-rate">` rate-card block from dubaicityofgold.com on 8 Dec 2026: 24K 453.00, 22K 419.25, 21K 402.00, 18K 344.75, 14K 268.75).
- Modify:
  - `prisma/schema.prisma` and a new migration `20261208130000_gold_rates`: new model `GoldRateSnapshot { id, k24 k22 k21 k18 k14 Decimal(10,2), estimated Boolean, source String, sourceUpdated String?, createdAt }`;
  - `src/lib/server/prices/engine.ts`, `src/lib/server/prices/sources.ts` (delete `openErApiFx`, `frankfurterFx`, `frankfurterFxHistory`, `FxQuote`);
  - `src/lib/server/prices/history.ts`, `src/lib/market.ts`, `src/config/catalog.ts` (`GOLD_KARATS` = the five Dubai karats);
  - every gold valuation caller listed by `grep -rlE "meltValueAed|purityFromKarat|phpPerGramAtKarat|KARAT_PURITY|GOLD_KARATS" src`;
  - `src/app/prices/page.tsx`, `src/components/prices/price-ticker.tsx`, `src/components/hero/living-gram.tsx`.

**Interfaces:**
- Consumes: `aedPerGram`, `formatAed` and `CURRENCY.usdPeg` (Task 2).
- Produces:
  - `type DubaiKarat = 24 | 22 | 21 | 18 | 14`
  - `type GoldRates = { perGram: Record<DubaiKarat, number>; estimated: boolean; source: string; sourceUrl: string; checkedAt: string }`
  - `Market.goldRates: GoldRates | null`
  - `goldRateAed(rates: GoldRates, purityPermille: number): { aedPerGram: number; estimated: boolean }`
  - `goldValueAed(rates, grams, purityPermille)`
  - `parseDcogRateCard(html: string): Record<DubaiKarat, number>` (throws on anything wrong)
  - `fetchDubaiRates(): Promise<{ perGram: Record<DubaiKarat, number>; sourceUpdated: string | null }>`
  - `estimateGoldRates(spotUsdPerOz: number, last?: { perGram: Record<DubaiKarat, number>; spotUsdPerOz: number }): Record<DubaiKarat, number>`

- [ ] **Step 1: Write the failing tests** in `dubai.test.ts`:
```ts
expect(parseDcogRateCard(fixture)).toEqual({ 24: 453, 22: 419.25, 21: 402, 18: 344.75, 14: 268.75 });
expect(() => parseDcogRateCard("<html></html>")).toThrow();
expect(() => parseDcogRateCard(fixture.replace('data-rate="419.25"', 'data-rate="abc"'))).toThrow();
expect(() => parseDcogRateCard(fixture.replace('data-rate="402.00"', 'data-rate="430.00"'))).toThrow(); // 21K above 22K
expect(saneAgainstSpot({ 24: 453 /* … */ }, 3781.17)).toBe(true);
expect(saneAgainstSpot({ 24: 600 /* … */ }, 3781.17)).toBe(false); // more than 5% from spot-derived 446.46
```
  And in `gold-rates.test.ts`, using the 8 Dec rates:
```ts
expect(goldRateAed(rates, 916)).toEqual({ aedPerGram: 419.25, estimated: false });
expect(goldRateAed(rates, 999).aedPerGram).toBe(453);
expect(goldRateAed(rates, 833).estimated).toBe(true);             // 20K, between 18K and 21K
expect(goldRateAed(rates, 833).aedPerGram).toBeCloseTo(344.75 + (402 - 344.75) * (833 - 750) / (875 - 750), 2);
expect(goldRateAed(rates, 958).aedPerGram).toBeGreaterThan(419.25); // between 22K and 24K
expect(goldRateAed(rates, 417).aedPerGram).toBeCloseTo(268.75 * 417 / 585, 2); // below 14K
expect(estimateGoldRates(3781.17)[22]).toBeCloseTo(446.46 * 1.0147 * 0.9255, 1);
```
- [ ] **Step 2:** Run both test files. Expected: FAIL (modules missing).
- [ ] **Step 3:** Implement `parseDcogRateCard`. Read `<span class="djg-ratecard__karat">NNK</span>` followed by `<strong data-rate="…">` pairs. Require all five karats, positive values and strictly descending order. `sourceUpdated` comes from the `djg-ratecard__updated` text. `fetchDubaiRates` GETs `https://dubaicityofgold.com/` with a 6 s timeout, `cache: "no-store"` and the user agent `OrvaneGold/1.0 (+https://orvanegold.vercel.app)`.
- [ ] **Step 4:** Implement `gold-rates.ts`.
  - An exact match at permille 999, 916, 875, 750 or 585 returns the published value.
  - Between two published karats, interpolate linearly by permille.
  - Below 585, scale the 14K rate by `permille/585`.
  - Above 999, return the 24K rate.
  - Every non-exact result has `estimated: true`.
  - `estimateGoldRates` uses the ratio of the last good reading to its spot (when given), otherwise the fallback constants. Round each karat to the nearest 0.25.
- [ ] **Step 5:** Engine changes:
  - Gold rates refresh when the last `GoldRateSnapshot` is over 10 minutes old.
  - A good reading that passes `saneAgainstSpot` is stored with `estimated: false`, `source: "Dubai Jewellery Group"`.
  - With no good reading in the last 2 hours, store an estimate from `estimateGoldRates(spot, lastGood)` with `estimated: true`.
  - Spot metals are still read from gold-api.com (and metals.dev) and priced with `aedPerGram`. `usdAed` is the peg, and `fxSource` becomes `"USD peg 3.6725"`.
  - `getMarket` returns `goldRates`.
  - History backfill converts USD with the peg instead of the Frankfurter series.
- [ ] **Step 6:** Wire every gold valuation (marketplace valuation, sell quotes, alerts, calculators, offer check, quick value, ticker, hero, the 24K hero number, shop spot-pegged prices) to `goldRateAed`/`goldValueAed`. Silver, platinum and palladium keep `meltValueAed(aedPerGram, grams, purity)`.
  - Spreads apply to the Dubai rate.
  - Alerts compare against the karat rate the user chose.
  - Wherever an estimate is shown, the UI says "Estimate from the world gold price — Dubai rate unavailable" (whole market estimated) or "Estimated from today's Dubai rates" (non-standard purity).
  - The `/prices` page shows the five Dubai rates with "Source: Dubai Jewellery Group" linked to `https://dubaicityofgold.com/dubai-gold-rate-today/`, the source's own "Updated …" text, and the note "Dubai rates exclude 5% VAT and making charges."
  - Remove the USD/PHP and FX-divergence UI.
  - Market-hours comments say Dubai time (Monday 03:00 to Saturday 02:00 Dubai).
- [ ] **Step 7:** Run the new tests. Expected: PASS. Then run the gate.
- [ ] **Step 8:** Manual check: `npm run dev` (launch config `luxx-vault-dev`), open `/prices` and `/`. Expected: 24K shows today's Dubai rate (compare with dubaicityofgold.com).
- [ ] **Step 9: Commit:** "Gold prices are Dubai's official rates, with a labelled estimate if the source is down".

### Task 4: The Orvane name and contact details

**Files:**
- Modify:
  - `src/config/brand.ts` (rewrite to the spec's shape);
  - `package.json` (`"name": "orvane"`);
  - `src/app/layout.tsx` metadata, `src/app/manifest.ts`, OG image routes, JSON-LD on `src/app/marketplace/page.tsx`, `src/app/shop/page.tsx` and the `[code]` pages;
  - the email templates and sender config (`EMAIL_FROM` default `"Orvane Gold and Diamonds <orvanegold@gmail.com>"`);
  - `src/components/site/site-footer.tsx`, `site-header.tsx`, `rotating-lines.tsx`;
  - `src/content/lines.ts` (English Orvane lines without invented history);
  - every file from `grep -rli "luxx" src public/manifest* scripts e2e` except `src/generated`.
- Test: `src/config/brand.test.ts` (new)

**Interfaces:**
- Produces, read by Tasks 5 to 9:
  - `brand.publicName`, `brand.siteName`;
  - `brand.contact.email: Confirmable<string>`;
  - `brand.contact.phone: { display: "+971 56 758 4469", e164: "+971567584469" }`;
  - `brand.contact.whatsappUrl: "https://wa.me/971567584469"`;
  - `brand.domain: "orvanegold.vercel.app"`;
  - `brand.location: { city: "Dubai", country: "United Arab Emirates" }`;
  - `brand.owner`, `brand.legalName`, `brand.address` (empty, `confirm: true`).
  - Removed keys: `social`, `branches`, `packagingTagline`, `tagline.fil`, `established`.

- [ ] **Step 1: Write the failing test** `brand.test.ts`:
```ts
expect(brand.publicName).toBe("Orvane Gold and Diamonds");
expect(brand.contact.whatsappUrl).toBe("https://wa.me/971567584469");
expect(JSON.stringify(brand)).not.toMatch(/luxx|antipolo|ongpin|facebook|\+63|09\d{2}/i);
```
- [ ] **Step 2:** Run it. Expected: FAIL.
- [ ] **Step 3:** Rewrite `brand.ts`. Follow `tsc` errors to update every consumer: remove follower counts, social links, branch lists and packaging lines from pages and the footer. Show the contact email, phone and WhatsApp in the footer and on contact surfaces. Hide the owner, legal name and address while empty.
- [ ] **Step 4:** Replace every remaining "Luxx4less", "Luxx", "luxx4less.ph" and `__luxx…` identifier with Orvane equivalents. The globalThis hook key becomes `__orvanePriceHooks`. Rename localStorage/cookie keys prefixed `luxx`/`lx-` to `orvane`/`ov-` (element ids such as `lx-tabbar` may stay).
- [ ] **Step 5:** Run `grep -rniE "luxx|antipolo|ongpin|manila|philippin|taglish|filipino" src public scripts e2e --include=*.ts --include=*.tsx --include=*.json --include=*.webmanifest | grep -v src/generated`. Expected: no output, except the `ph-locations.json` import that Task 8 replaces.
- [ ] **Step 6:** The gate passes.
- [ ] **Step 7: Commit:** "The site is now Orvane Gold and Diamonds, with Dubai contact details".

### Task 5: The Solitaire logo

**Files:**
- Modify:
  - `scripts/build-logo.ts`, `src/components/brand/logo-data.ts`, `logo-svg.ts`, `logo.tsx` (emblem and lockups);
  - `scripts/build-icons.ts`;
  - the 3D bar stamp (its canvas drawing in the hero bar module);
  - the listing-photo watermark (marketplace image processing);
  - the email header logo;
  - `src/app/icon.svg`, `src/app/apple-icon.png`, `public/icons/*`, `public/brand/*` (regenerated, Luxx4less files deleted).
- Reference: `docs/brand/orvane-logo-options.png` and `.html` (option 1).

**Interfaces:**
- Consumes: `brand.siteName` (Task 4).
- Produces: the same exported component names as today (`Emblem`, `Lockup`, and the detail levels full, simple and mono), so callers are unchanged. The geometry is a ring (circle, stroke ≈ 7/100 of the box, centre at 58% height) plus a brilliant-cut diamond (table, crown, culet facets) at the top. The wordmark is `ORVANE` in Cinzel 600 with 0.32em tracking, with `GOLD AND DIAMONDS` in Cinzel at 0.42em tracking.

- [ ] **Step 1:** Rewrite the emblem geometry in `build-logo.ts`/`logo-data.ts`. The diamond uses ice (`#BFD8E4` to white) with champagne facet lines. The mono level is single-colour gold. The simple level (≤48 px) drops the inner facet lines.
- [ ] **Step 2:** Run `npm run brand:icons`. Expected: the favicon, app icons, `public/brand/orvane-*.svg` and the 1080 px PNG are written, and no `luxx4less-*` file remains in `public/`.
- [ ] **Step 3:** Update the 3D bar stamp, watermark and email header to the new emblem. The watermark text is the emblem plus the listing code.
- [ ] **Step 4:** Visual check: render `/design-system`, the header (desktop 1440 and phone 390) and an email preview with Playwright (`.shot-tmp.mjs` pattern in the scratchpad). Look at each image. Expected: the ring and diamond are crisp at 24 px and nothing is clipped.
- [ ] **Step 5:** The gate passes, including the logo snapshot tests updated to the new geometry.
- [ ] **Step 6: Commit:** "A new logo: Orvane's gold ring with a single diamond".

### Task 6: No photos

**Files:**
- Delete:
  - `public/images/**` (owner, team, store, logo);
  - `src/content/images.ts`, `src/content/brand-images.ts`, `src/content/people.ts`;
  - `src/components/media/brand-image.tsx` (if nothing else uses it);
  - `src/app/about/page.tsx`, `src/components/about/team-fan.tsx`, `visitor-wall.tsx`, `brand-lines.tsx` (if only used by about);
  - `scripts/process-images.ts` and the `images` npm script;
  - `docs/screenshots/**` (Luxx4less UI);
  - the `missing-photos` block in TODO.md.
- Modify:
  - `next.config.ts` (permanent redirect `/about` → `/`);
  - every page that imported a brand image (home sections, footer, shop/sell heroes), which get photo-free layouts using the existing velvet surfaces, `GoldRule` and type;
  - the footer and nav links to `/about` (removed).
- Move (outside the repo, not deleted): `brand-assets/` → `C:\CLIENT FILES\LUXXE4LESS\luxx4less-photos-archive\brand-assets\`.

- [ ] **Step 1:** Delete the files above and fix every import `tsc` reports.
- [ ] **Step 2:** Run `git ls-files | grep -iE "\.(jpe?g|png|webp|avif)$"`. Expected: only `audit/screenshots/*` (the reference site), `docs/fonts/*`, `docs/brand/orvane-logo-options.png`, `public/icons/*`, `public/brand/*` and `src/app/apple-icon.png`. None shows a person.
- [ ] **Step 3:** Move `brand-assets/` out of the repo to the archive path above. `git status` shows no tracked deletions for it, since it is git-ignored apart from its README; if the README is tracked, delete it in git.
- [ ] **Step 4:** The gate passes. `curl -sI localhost:3000/about` gives `308` to `/`.
- [ ] **Step 5: Commit:** "All photos are gone from the site; the people page is retired".

### Task 7: WhatsApp button

**Files:**
- Create: `src/components/site/whatsapp-button.tsx`, `src/components/site/whatsapp-glyph.tsx` (our own drawn SVG glyph)
- Modify:
  - `src/components/site/site-header.tsx`, rendering `<WhatsAppButton />` next to `<MobileTabBar />` so it appears on every page that has the header;
  - `src/components/site/mobile-tab-bar.tsx`, which sets `data-sheet-open` on `<html>` while a sheet is open;
  - `e2e/mobile-audit.spec.ts`.

**Interfaces:**
- Consumes: `brand.contact.whatsappUrl` (Task 4).
- Produces: `WhatsAppButton(): JSX.Element`. It is an `<a href={whatsappUrl} target="_blank" rel="noopener" aria-label="Chat with us on WhatsApp">`, a 56 px round champagne button with the glyph, fixed at `right: 1rem` with z-index below the sheets (`z-[34]`).
  - Phones (`< lg`): `bottom: calc(4.75rem + env(safe-area-inset-bottom))`, which clears the tab bar.
  - `lg` and up: `bottom: 1.5rem`.
  - Hidden when `html[data-sheet-open]` is set, and in print.
  - Under reduced motion, no entrance animation.

- [ ] **Step 1: Write the failing e2e assertions** in `mobile-audit.spec.ts` (at 390×844, as a guest on `/` and `/shop`):
```ts
const wa = page.getByRole("link", { name: "Chat with us on WhatsApp" });
await expect(wa).toHaveAttribute("href", "https://wa.me/971567584469");
const a = await wa.boundingBox(); const bar = await page.locator("#lx-tabbar").boundingBox();
expect(a!.y + a!.height).toBeLessThanOrEqual(bar!.y - 4);   // never overlaps the bottom bar
expect(a!.width).toBeGreaterThanOrEqual(24);
await page.getByRole("button", { name: "Sell" }).click();
await expect(wa).toBeHidden();                               // gone while a sheet is open
```
  Plus a desktop check at 1440×900: the button is visible at the lower right, inside 32 px of the corner.
- [ ] **Step 2:** Run `npx playwright test e2e/mobile-audit.spec.ts`. Expected: the new assertions FAIL.
- [ ] **Step 3:** Implement the component and the `data-sheet-open` attribute.
- [ ] **Step 4:** Run the spec again. Expected: PASS, including the existing 24 px target-size and no-overlap checks across all 46 pages.
- [ ] **Step 5: Commit:** "A WhatsApp button on every page opens a chat with Orvane".

### Task 8: UAE details instead of Philippine ones

**Files:**
- Create: `src/content/uae-locations.json` (7 emirates, each with its main areas; Dubai at least Deira, Bur Dubai, Al Barsha, Jumeirah, Dubai Marina, JLT, Downtown, Business Bay, Al Quoz, Mirdif, Al Nahda, Silicon Oasis); `scripts/build-locations.ts` updated or removed.
- Delete: `src/content/ph-locations.json`
- Modify:
  - `src/lib/phone.ts` and `phone.test.ts`, `src/lib/server/sms/phone-verification.ts`, `src/components/verification/phone-step.tsx`;
  - `src/config/kyc.ts` and `src/lib/server/kyc/rules.ts` with their tests;
  - `src/lib/locations.ts`, `location-picker.tsx`, `filter-bar.tsx`;
  - `src/config/catalog.ts` (`GOLD_TYPES`, `NEW_SELLER_LIMITS.maxListingValueAed: 10_000`);
  - `src/lib/face-policy.ts` (`highValueAed: 6_000`);
  - `src/lib/shop.ts` (`SHOP_TIER2_MAX_AED = 55_000`);
  - `src/lib/server/shop/admin-actions.ts` (delivery fee cap 10,000);
  - `src/lib/scam-detect.ts` and its test;
  - every file in `grep -rli gcash src` (copy and form options);
  - delivery wording (couriers);
  - `src/app/(legal)/terms`, `src/app/(legal)/privacy`;
  - `src/components/site/get-app-button.tsx`, `src/components/install/get-the-app.tsx`, `src/app/install/page.tsx`, `src/config/app-release.ts`;
  - `public/downloads/*` (APK deleted).

**Interfaces:**
- Produces:
  - `normalizeUaeMobile(input: string): string | null`, which returns the E.164 form `+9715XXXXXXXX`; replaces the PH normaliser at every call site;
  - `ID_TYPES` values `emirates_id`, `passport`, `uae_driving_licence`, `gcc_id`;
  - `ADDRESS_PROOF_KINDS` values `utility_bill`, `tenancy_contract`, `bank_statement`;
  - `BUSINESS_REG_KINDS` values `trade_licence`, plus an optional `vat_trn` field.

- [ ] **Step 1: Write the failing tests**:
```ts
// phone.test.ts
for (const s of ["056 758 4469", "+971 56 758 4469", "971567584469", "0567584469"]) expect(normalizeUaeMobile(s)).toBe("+971567584469");
expect(normalizeUaeMobile("0917 192 5982")).toBeNull();
expect(normalizeUaeMobile("+971 4 123 4567")).toBeNull(); // landline: no SMS
// scam-detect.test.ts
expect(detect("send to my IBAN AE070331234567890123456").kinds).toContain("account_number");
expect(detect("pay me on Western Union instead").kinds).toContain("off_platform_payment");
expect(detect("my gcash is 0917…").kinds).not.toContain("gcash"); // the GCash-specific kind is gone
// kyc rules
expect(idTypeLabel("emirates_id")).toBe("Emirates ID");
```
- [ ] **Step 2:** Run them. Expected: FAIL.
- [ ] **Step 3:** Implement the phone, KYC, locations, scam-detect, catalog and limit changes. Remove GCash as a payment method name everywhere; payment methods are bank transfer (receipt), pay in store and cash on delivery. The Shop settings "payment details" field label becomes "Bank transfer details (IBAN, bank, account name)".
- [ ] **Step 4:** Rewrite terms and privacy for the UAE: UAE federal law, Federal Decree-Law 45/2021 (PDPL), 18+, the marketplace fee, and KYC kept as the AML rules require. Keep the "pending lawyer review" banner. No invented company details: use `brand` values and hide the empty ones.
- [ ] **Step 5:** Hide "Get the app" (button, header slot, install page's Android section). Delete the APK. The install page keeps the iPhone/Android "Add to Home Screen" instructions only.
- [ ] **Step 6:** Run `grep -rniE "gcash|philsys|barangay|lbc|j&t|lalamove|\+63|dti|bir|sss|umid" src --include=*.ts --include=*.tsx | grep -v src/generated`. Expected: no output.
- [ ] **Step 7:** The gate passes.
- [ ] **Step 8: Commit:** "Dubai details: UAE phones, Emirates ID, emirates and areas, bank transfer instead of GCash".

### Task 9: Guard test, docs and the full e2e run

**Files:**
- Create: `src/lib/no-old-brand.test.ts`
- Modify: `README.md`, `DEPLOY.md` (CLI-only deploys, the new-database steps, the env-var list, no Git auto-deploy), `DECISIONS.md` (new dated entry summarising the rebrand and the Dubai rate source), `TODO.md` (rewritten for Orvane: owner to-dos per the spec), `PROMPT.md` (a top note: historical brief, superseded by the 8 Dec 2026 spec), and all `e2e/*.spec.ts` for new names, AED strings, UAE phone numbers and Emirates ID.

- [ ] **Step 1: Write the guard test** `no-old-brand.test.ts`. It walks `src/` (excluding `src/generated`), `public/`, `prisma/schema.prisma` and `scripts/`, reading text files, and asserts none match `/luxx|₱|\bPHP\b|gcash|antipolo|philippin/i`. Binary files are skipped by extension.
- [ ] **Step 2:** Run it. Expected: PASS (Tasks 2 to 8 removed everything). If it fails, fix the files it names.
- [ ] **Step 3:** Update the docs listed above.
- [ ] **Step 4:** Recover the e2e 2FA secrets into the scratchpad (method in the memory note `luxx-vault-website`), then run each e2e spec on its own: `auth`, `marketplace`, `shop`, `fees`, `face-check`, `mobile-audit`. Expected: all pass.
- [ ] **Step 5:** Final gate: `tsc`, `eslint`, `vitest`.
- [ ] **Step 6: Commit:** "Orvane: docs, guard test against old branding, all tests green". Push via `C:\CLAUDE CODE` (fetch the clone's branch, then push `FETCH_HEAD`).

### Task 10: Launch on orvanegold.vercel.app (with Ralph)

Each step marked (Ralph) needs his yes in chat, or his own hands in Edge signed in as dezekielshop.

- [ ] **Step 1: (Ralph)** Vercel → `orvanegold` → Storage. Create a new Neon database `orvanegold-db` in the region nearest Dubai. Connect it to Production, Preview and Development, and disconnect `luxx4less-db` from this project without deleting it. Set the project's function region to match.
- [ ] **Step 2: (Ralph)** In Environment Variables:
  - delete the Luxx4less `SMTP_PASSWORD`, `SMTP_USER`, `EMAIL_FROM`, Messenger and Viber tokens and the Semaphore sender (confirm each);
  - set `BETTER_AUTH_URL=https://orvanegold.vercel.app`;
  - Ralph pastes a new `BETTER_AUTH_SECRET` from `node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"` run in his own terminal;
  - email stays mock until the owner sets the orvanegold Gmail app password (`SMTP_USER=orvanegold@gmail.com`, `SMTP_PASSWORD`, `EMAIL_FROM`).
- [ ] **Step 3:** Deploy from Edge-authorised CLI or the dashboard: `npx vercel deploy --prod` once the CLI is logged in as dezekielshop (or Ralph clicks Redeploy). Expected: the build log shows all migrations applied to the new database.
- [ ] **Step 4:** Smoke test on https://orvanegold.vercel.app with `curl` and a browser:
  - the title says Orvane;
  - `/prices` 24K equals dubaicityofgold.com's 24K;
  - the WhatsApp button links to wa.me/971567584469;
  - `/about` redirects;
  - no ₱ appears;
  - sign-up shows the test-mode email notice.
- [ ] **Step 5: (Ralph / owner)** The owner signs up with orvanegold@gmail.com once email works. Then run `npx tsx scripts/grant-role.ts orvanegold@gmail.com super_admin` against the new `DATABASE_URL` (pulled with `vercel env pull` to the scratchpad, never committed).
- [ ] **Step 6: (Ralph)** Remove `luxx4less.vercel.app` from Domains, and upload `public/brand/orvane-emblem-1080.png` as the project avatar.
- [ ] **Step 7:** Update the memory notes `orvane-gold-rebrand` and `luxx-vault-website` with the launch state.
