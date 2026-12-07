# Orvane Gold and Diamonds — rebrand of the Luxx4less site (design)

Date: 8 Dec 2026. Status: approved in conversation by Ralph ("every is correct"), plus the later request for exact Dubai gold rates.

## Intent

A **new owner** is taking over the platform. The live Luxx4less web marketplace and shop becomes **Orvane Gold and Diamonds**, a business based in **Dubai** with prices in **AED**. Nothing that identifies Luxx4less stays: not the name, logo, photos, people, branches or social pages, and none of its customers' data. The features stay: live prices, tools, alerts, the verified marketplace, the Official Shop and the staff area.

The code is rebranded in place: the same folder `luxx-vault/` and the same branch `claude/hopeful-gates-06x3c8`. The site moves to the free Vercel address **https://orvanegold.vercel.app**. The Vercel project was renamed `orvanegold` and that address added on 8 Dec 2026. No custom domain will be bought.

## Goals

1. The name is **Orvane Gold and Diamonds** everywhere: the site name **Orvane**, page titles, emails, the web app manifest, OG images, JSON-LD and legal pages.
2. A **new Orvane logo**. The owner picks one of 3 options before it is built in. It replaces the Luxx4less emblem everywhere the emblem appears: header, footer, favicon, app icons, OG images, email header, listing-photo watermark, the 3D bar stamp and the Vercel avatar.
3. **No photos.** Every brand photo is removed from the site and from tracked files: founder, team, storefront and guests. The `/about` "Behind the counter" page is removed (it redirects to `/`), and so are the components that only served it (team fan, visitor wall). Pages that used photos get photo-free layouts.
4. **Dubai**:
   - Contact: email **orvanegold@gmail.com**, phone **+971 56 758 4469**.
   - A floating **WhatsApp button** sits at the lower right of every page and opens `https://wa.me/971567584469` in a new tab. On phones it sits above the bottom Buy/Sell bar and never covers it.
   - The owner's name, the legal name and the address stay empty and hidden until supplied (`confirm: true` in `brand.ts`).
5. **AED** for every price, amount, fee and total. The format is `AED 1,234.50` (`Intl` `en-AE`, currency `AED`).
6. **Dubai gold rates, exact.** The gold price the site shows is the official Dubai retail rate for 24K, 22K, 21K, 18K and 14K, as published by the Dubai Jewellery Group (see "Price engine").
7. Orvane starts on a **new empty database**. The Luxx4less database is left untouched and never wiped.

## Non-goals

- New features, a light theme, Arabic language, or a new look beyond the logo and words (velvet and champagne stay).
- Real SMS, ID or face checks, a payment hold, or card payments. Test modes stay test modes, labelled as now.
- A custom domain, a new Android app build, or rewriting git history. Old photos remain in the history of the public repository. Ralph knows this.
- Rebuilding the Luxx4less client report and admin guide PDFs.

## Anti-goals (a failure even if everything else works)

- Any visible trace of Luxx4less: name, logo, photo, phone, Facebook link or Philippine address, on any page, email, icon or metadata.
- A gold price labelled as the Dubai rate that is not the Dubai rate. An estimate must always say it is an estimate.
- Orvane reading or showing Luxx4less customers' accounts, ID records, orders or chats.
- Payment details (IBAN, account numbers) in code or on public pages. They live only in the database (Shop settings) and show only on a buyer's or seller's own page, as now.

## Constraints (kept from the project)

- Next.js 16.3: read `node_modules/next/dist/docs` before writing code. Prisma 7, Better Auth, Tailwind 4.
- No secrets in git. Ralph or the owner types keys into Vercel; Claude never asks for them.
- Business facts only in `src/config/brand.ts`.
- Never sign in or create accounts on the live site for the owner. Never commit unconsented photos.
- The Vercel project lives in team LUXX4LESS (account dezekielshop). The Vercel CLI on the PC is logged in as another account, so project settings are changed in Ralph's Edge (signed in as dezekielshop) or after he logs the CLI in.
- Tests: `npx tsc --noEmit`, `npx eslint .`, `npx vitest run`, and the e2e specs one at a time.

## Approaches considered

**Where Orvane runs.** (a) A brand-new Vercel project, database and email under accounts the new owner controls. (b) The existing Vercel project, renamed, with a new empty database. Ralph chose (b) and asked for the free Vercel address. The old database stays as it was, so nobody's data is deleted.

**Gold price source.**
1. *World spot price converted to AED* (USD/oz × 3.6725 ÷ 31.1035 × purity). This is always available, but on 8 Dec 2026 it gave AED 446.46 for 24K while the Dubai rate was AED 453.00, about 1.5% low. Dubai karat rates also don't follow plain purity: 22K is 0.9255 of 24K, not 0.916.
2. *Read the Dubai Jewellery Group's published rates* (chosen). The rates are exactly what Dubai shops quote. A labelled estimate from approach 1, adjusted with the Dubai ratios last seen, is the fallback.
3. *A paid gold-data API with AED retail rates.* It costs money and still isn't the Dubai rate. Rejected.

**Money fields in the database.** Every amount is stored in fields named `*Php` (`pricePhp`, `amountPhp`, `phpPerGram` and so on). Options: keep the names and only change the display; rename them to `*Aed`; or rename them to currency-neutral names. Because Orvane starts on an empty database, renaming is safe. Claude's call: rename `Php` → `Aed` in the Prisma schema with a migration, plus the matching code, so no code says "Php" while it holds dirhams.

## Price engine (Dubai)

- **Primary source:** `https://dubaicityofgold.com/`, the site of the Dubai Jewellery Group (the industry body set up under Dubai Economy & Tourism).
  - Its home page server-renders a rate card, "Today's gold rate · Suggested retail jewellery price · AED / Gram", with `<strong data-rate="453.00">` for 24K, 22K, 21K, 18K and 14K, plus an "Updated N mins ago" line.
  - Fetch it on the server only, parse those five numbers, and cache them.
  - Refresh when the cached reading is over 10 minutes old, using the same on-request refresh plus the daily cron the engine already uses.
  - The site has no robots.txt (404 on 8 Dec 2026). Send one request per refresh at most, with a plain user agent, and show the source with a link wherever the rates appear.
- **Sanity check:** accept a reading only if:
  - all five numbers parse and are positive;
  - they fall in descending karat order;
  - 24K is within ±5% of the spot-derived 24K.
  
  Otherwise treat the fetch as failed.
- **Fallback:**
  - With no good Dubai reading for 2 hours, show an **estimate**: spot × 3.6725 ÷ 31.1035, times the last good 24K premium over spot, times the last good karat ratios.
  - Before any good reading exists, use the ratios read on 8 Dec 2026: 22K 0.9255, 21K 0.8874, 18K 0.7610, 14K 0.5933, and a 24K premium of 1.0147.
  - The estimate is labelled on screen, e.g. "Estimate from the world gold price — Dubai rate unavailable".
- **Spot** still comes from gold-api.com (USD/oz) for the sanity check, the fallback, and silver/platinum/palladium. Those metals have no Dubai rate and show as spot × 3.6725, with the label that already says so.
- **USD/AED** is the fixed peg 3.6725. The open.er-api.com and Frankfurter FX sources and the divergence note are removed.
- **Karats:** 24, 22, 21, 18, 14. 10K is dropped (not sold in Dubai). Calculators, alerts, the hero, the ticker, the prices page and listing valuations all use the Dubai per-karat rate.
- **VAT:** a note on the prices page: "Dubai rates exclude 5% VAT and making charges."
- **History:** the new database starts empty. Charts show our own readings, as the engine already does. The optional gold-api.com key for longer history converts with the peg.
- **Shop spreads** ("We buy at / We sell at") are applied to the Dubai rate.

## Dubai details that replace Philippine ones

- **Phone numbers:** UAE mobiles in `+971 5X XXX XXXX` form (accepting `05X…` and `+9715X…`). SMS stays in test mode.
- **Accepted IDs** (`src/config/kyc.ts`): Emirates ID (front and back, has expiry), passport, UAE driving licence, GCC national ID card.
  - Proof of address: utility bill (DEWA/ADDC/SEWA/Etihad WE), tenancy contract (Ejari), bank statement.
  - Business sellers: trade licence, plus the VAT TRN if registered.
  - Seller payouts: bank account (IBAN) in the same name as the ID.
- **Marketplace locations:** the seven emirates with their main areas replace `ph-locations.json`.
- **Gold types** (`catalog.ts`): UAE/Dubai, Italian, Turkish, Indian, Saudi, Other.
- **Payments:** GCash is removed everywhere (forms, labels, scam-detection wording, fees page). Bank transfer with receipt upload, pay in store and cash on delivery stay. Payment details remain DB-only.
- **Limits and defaults:**
  - Shop orders of AED 55,000 or more need an ID-verified account (Tier 3). This matches the UAE cash-transaction threshold for gold dealers.
  - Layaway from AED 1,000 (default 30% down, 3 months, editable).
  - Marketplace fee stays 3%, paid within 7 days.
- **Delivery wording:** UAE couriers (Aramex, Emirates Post, local courier) and meet-up.
- **Legal pages:** terms and privacy are rewritten for the UAE (UAE federal law, PDPL for personal data), still marked "pending lawyer review".
- **Scam detection:** UAE banks and IBAN patterns replace GCash and Philippine banks.
- **Removed:** the Taglish tagline, packaging fields, branches, the Facebook/Instagram/Lazada/Messenger links and follower counts, the founder and the people content (`people.ts`, `lines.ts` where Luxx4less-specific), and the custom ₱ glyph font.

## Name, logo, contact

- `brand.ts`:
  - `publicName: "Orvane Gold and Diamonds"`, `siteName: "Orvane"`;
  - `legalName`, `ownerName` and `address` empty with `confirm: true`;
  - `contact.email: orvanegold@gmail.com`;
  - `contact.phone` and `contact.whatsapp: +971 56 758 4469`;
  - `domain: orvanegold.vercel.app`;
  - `location: Dubai, United Arab Emirates`;
  - taglines rewritten in English without invented history (no "since 2019").
- **Logo: option 1, "The Solitaire"** (chosen by Ralph, 8 Dec 2026): the O is a gold ring (circle, heavy gold stroke) with one brilliant-cut diamond (ice-white with gold facet lines) set on top. Wordmark ORVANE in Cinzel with wide tracking; "GOLD AND DIAMONDS" beneath in small spaced Cinzel. The concept sketch is `docs/brand/orvane-logo-options.png`; refine the geometry, don't change the idea. 3 options were drawn and shown to Ralph. The chosen one is built through the existing pipeline (`scripts/build-logo.ts` → `logo-data.ts` → `logo-svg.ts`, `npm run brand:icons`), replacing the Luxx4less L-and-octagon geometry.
- **WhatsApp button:** a fixed, round gold button with the WhatsApp glyph (drawn in our own style, not a copied asset), labelled "Chat with us on WhatsApp".
  - It sits bottom-right with safe-area insets and is hidden inside print.
  - It never covers the phone bottom bar or the Buy/Sell sheets. It hides while a sheet is open.
  - It meets the phone audit's 24 px target rule.
- **Email sender:** "Orvane Gold and Diamonds <orvanegold@gmail.com>". Until the owner types that Gmail's app password into Vercel, email runs in labelled test mode on production.

## Launch steps (each needs Ralph or the owner where noted)

1. Build and test locally on a fresh local database.
2. **Ralph's go-ahead, then in Edge as dezekielshop:** create a new empty Neon database from Vercel Storage, in the region nearest Dubai that Neon offers, and connect it to `orvanegold` in place of `luxx4less-db`. Leave `luxx4less-db` and its data untouched. Set the function region to match.
3. Set `BETTER_AUTH_URL=https://orvanegold.vercel.app`. The owner types the Gmail app password (SMTP) for orvanegold@gmail.com into Vercel.
4. Deploy with `npx vercel deploy --prod`. Migrations run during the build.
5. The owner signs up on the live site with orvanegold@gmail.com. Then make that account super_admin with `scripts/grant-role.ts` against the new database.
6. Remove `luxx4less.vercel.app` from the project's domains. Upload the new logo as the Vercel project avatar.
7. Hide "Get the app" and remove the Luxx4less APK from `public/downloads` until an Orvane Android build exists. The iPhone home-screen app updates through the manifest.

## Settled after the builder check (8 Dec 2026)

- **Pushing is safe.** The Vercel project has no connected Git repository (checked in Settings → Git on 8 Dec), so a push never deploys. `DEPLOY.md`'s "rebuilds on every push" is stale and gets corrected. Only `npx vercel deploy --prod` deploys, and it runs `prisma migrate deploy`. **No deploy happens until the new database is connected.** The new database replaces `luxx4less-db` in Production, Preview and Development. Local development uses a fresh local database (`luxx-pg`, new name `orvane`).
- **Old deployments:** Vercel Authentication (Standard Protection) is on, so old Luxx4less deployment URLs need a Vercel login on the team. They are not public. They are kept for rollback, not deleted. (Claude's call.)
- **Luxx4less keys in Vercel** (Claude's call; each deletion is confirmed with Ralph at launch):
  - **Removed:** the Luxx4less Gmail SMTP password, `SMTP_USER` and `EMAIL_FROM`; the Messenger page token and app secret; the Viber bot token; the Semaphore sender.
  - **Replaced:** `BETTER_AUTH_SECRET`, with a new random value Ralph generates and pastes. Old sessions are meaningless on the new database anyway.
  - **Kept:** `CRON_SECRET`, `GOLD_API_KEY` (a data key, not brand-specific), `MAILBOX_KEY`, and the `ALLOW_MOCK_*_IN_PRODUCTION` switches.
  - Email runs in labelled mock mode (the private mailbox) until the owner sets orvanegold@gmail.com's app password. New customers can't confirm their sign-up in that window, so getting the password set is part of launch.
- **Viber and Messenger alerts** stay in the code in labelled test mode, with no Luxx4less tokens. Email alerts work as before. (Claude's call.)
- **Other peso limits in AED** (Claude's call, roughly 1 AED ≈ 16 PHP, rounded to friendly numbers, all in code constants or settings Ralph can check):
  - face re-check above **AED 6,000** (was ₱100,000);
  - new-seller maximum listing value **AED 10,000** (was ₱150,000);
  - shop orders need Tier 3 from **AED 55,000** (approved);
  - layaway from **AED 1,000** (approved);
  - cash-on-delivery limit: none by default (as before);
  - delivery fee: quoted per order (as before);
  - marketplace fee minimum and maximum: none by default (as before);
  - input caps such as delivery fee ≤ ₱100,000 become ≤ AED 10,000.
- **Purities outside the five Dubai karats** (Claude's call):
  - Between two published karats, interpolate linearly by purity. For example, 20K (0.833) sits between 18K and 21K.
  - Below 14K, scale the 14K rate by purity.
  - These values are labelled "estimated from today's Dubai rates". The five published karats show unlabelled.
  - The karat list offered in forms is 24, 22, 21, 18, 14. Existing code paths that accept other purities use this rule.

## Left to the builder

The order of work, file-by-file changes, the area list per emirate, the exact copy, the test updates (unit and e2e, including the mobile audit without `/about`), the README/DEPLOY/DECISIONS/TODO updates, and the package name (`orvane`). The folder name `luxx-vault/` stays.
