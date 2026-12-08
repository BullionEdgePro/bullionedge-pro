# Orvane Gold and Diamonds

Dubai gold and diamond storefront, live Dubai gold rate and verified marketplace, priced in UAE dirhams (AED). Live at **https://orvanegold.vercel.app**.

Business facts (name, contact, address, licence) live only in `src/config/brand.ts`; anything marked unconfirmed there stays hidden on the site. Put it online with **`DEPLOY.md`**. Decisions are in `DECISIONS.md`, owner to-dos in `TODO.md`. The current design spec is `docs/superpowers/specs/2026-12-08-orvane-rebrand-design.md`; `PROMPT.md` is the original brief, kept for history.

## Run it

```powershell
cd "path\to\bullionedge-pro\luxx-vault"
npm install
copy .env.example .env      # then fill in DATABASE_URL and BETTER_AUTH_SECRET
npx prisma migrate dev
npm run dev:users           # local test accounts (*@orvane.test)
npm run dev
```

Needs Node.js 22+ and PostgreSQL. Then open http://localhost:3000 and http://localhost:3000/design-system (design board).

## Useful commands

| Command | What it does |
|---|---|
| `npm test` / `npm run lint` / `npm run typecheck` | Checks |
| `npm run test:e2e` | Browser tests (dev server running; run one spec at a time, e.g. `npx playwright test e2e/shop.spec.ts`) |
| `npm run db:migrate` | Apply database schema changes locally |
| `npm run dev:users` | Create the local test accounts |
| `npm run brand:logo` | Rebuild the Orvane logo geometry (the solitaire ring) |
| `npm run brand:icons` | Rebuild favicon, app icons and the logo files in `public/brand/` |
| `npm run media -- <source folder>` | Rebuild the web versions of the generated film and backdrops in `public/media/` (originals live outside the repo) |
| `npm run screenshots` | Review screenshots (needs `npm run build && npm start` running) |

## What is real and what is test mode

Text-message codes, ID and face checks, the payment hold on member trades, and Viber/Messenger alerts run in **test mode** until the owner switches each one on with its own provider keys. Each shows a visible test-mode label while it is off. Payment details (bank, IBAN) are stored only in the database (Admin → Shop settings) and are shown only to a buyer on their own order or fee page, never in the code.
