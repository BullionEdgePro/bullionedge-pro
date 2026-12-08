# TODO

## Where things stand (8 Dec 2026)

- **https://orvanegold.vercel.app**: Vercel project `orvanegold` (team of dezekielshop), Neon `orvane-db`
  (Singapore), a new empty database. Deployed with the Vercel CLI only (`npx vercel deploy --prod` from
  `luxx-vault/`); pushes to GitHub do not deploy. Steps in `DEPLOY.md`.
- The earlier Luxx4less database was disconnected, not wiped. Orvane never reads it.
- Test modes, each labelled on screen: SMS codes, ID and face checks, the payment hold on member trades,
  Viber/Messenger alerts. They stay in test mode until the owner says otherwise.
- Tests: `npx tsc --noEmit`, `npx eslint .`, `npx vitest run`, then each e2e spec on its own
  (`auth`, `marketplace`, `shop`, `fees`, `face-check`, `mobile-audit`) against a local database.

## Owner to-dos

- **Confirm the business facts** in `src/config/brand.ts`: owner's name, legal name, trade licence,
  address and opening hours. Until confirmed they stay hidden on the site.
- **Bank details for transfers**: Admin → Shop settings → "Bank transfer details (IBAN, bank, account name)".
  Bank transfer stays switched off until this is filled in. Sellers also pay their marketplace fees here.
- **Shop rules**: check the layaway, hold and cash-on-delivery defaults in Shop settings, then add the first
  pieces with photos the owner has the right to use.
- **Marketplace fees**: confirm the rate and the days to pay in Staff › Marketplace fees.
- **Layaway in the terms**: checkout offers layaway and meet-up handover, but the terms don't describe them
  yet. Decide the layaway rules (down payment, months, missed payments) so they can be added.
- **Legal review**: the terms and privacy pages cite the UAE PDPL and AML law and carry a
  "pending lawyer review" note. Have a UAE lawyer check them; name a data protection officer if there is one.
- **When ready, each with its own keys typed into Vercel**: a UAE SMS gateway (the old Semaphore one only
  reaches Philippine numbers), a KYC vendor with face checks, a payment provider, a gold-api.com key
  for longer price charts, Viber bot / Facebook Page alerts.
- **Email**: `orvanegold@gmail.com` sends sign-in and order emails through Gmail with an app password.
  A domain email (e.g. Resend) would land in fewer spam folders.

## Known gaps

- Old Luxx4less photos remain in the history of the public repository (not rewritten, by choice).
- No Arabic version, no Android app (the site can be added to a phone's home screen from `/install`).
