# Put Orvane online with Vercel

The site is the Vercel project **orvanegold** (team of dezekielshop@gmail.com), served at **https://orvanegold.vercel.app**, region Singapore (`sin1`). It is deployed **from the command line only**: there is no Git auto-deploy, so pushing to GitHub does not change the live site.

Never put a password, API key or bank detail in this repository. Secrets go into Vercel's Environment Variables screen, typed by the owner.

---

## 1. Database (once)

The project has its own empty Neon database, `orvane-db`, region Singapore, created from the project's **Storage** tab and connected to **all environments**. Vercel adds `DATABASE_URL` and `DATABASE_URL_UNPOOLED` itself.

If you ever need to replace it: disconnect the old database in **Storage**, create a new Neon database there, connect it to all environments, then deploy (step 3). Every deploy runs `prisma migrate deploy` first, so the tables are created on the first build.

## 2. Environment variables

Vercel → project **orvanegold** → **Settings → Environment Variables**. Names only below; the owner types the values.

| Name | What it is |
|---|---|
| `DATABASE_URL`, `DATABASE_URL_UNPOOLED` | Added by the Neon connection |
| `BETTER_AUTH_SECRET` | A fresh random secret (https://generate-secret.vercel.app/32) |
| `BETTER_AUTH_URL` | `https://orvanegold.vercel.app` |
| `EMAIL_PROVIDER` | `smtp` |
| `SMTP_HOST`, `SMTP_PORT` | `smtp.gmail.com`, `465` |
| `SMTP_USER` | `orvanegold@gmail.com` |
| `SMTP_PASSWORD` | A Gmail **app password** for that account (Google Account → Security → App passwords) |
| `EMAIL_FROM` | `Orvane Gold and Diamonds <orvanegold@gmail.com>` |
| `HIBP_CHECK` | `on` |
| `CRON_SECRET` | A random secret; protects the daily price refresh |
| `GOLD_API_KEY`, `METALS_DEV_API_KEY` | Optional price-feed keys; without them the site uses its free sources |

Leave `ALLOW_MOCK_EMAIL_IN_PRODUCTION` and `MAILBOX_KEY` unset once real email works. SMS, ID/face checks and alerts stay in test mode until their own keys are added (see `.env.example`).

Check that no variable from the earlier site is left behind (old database URLs, an old `NEON_PROJECT_ID`, an old Gmail).

## 3. Deploy

From `luxx-vault`, signed in to the Vercel CLI as the account that owns the project (`npx vercel login`, done by the owner):

```powershell
npx vercel deploy --prod
```

Wait for **Ready**. The first deploy on a new database creates the tables.

## 4. The first owner account

1. Open https://orvanegold.vercel.app/sign-up and create the owner's account; confirm the email.
2. Give it the top role (run with the production `DATABASE_URL` in your shell, never saved to a file in the repo):

   ```powershell
   npx tsx scripts/grant-role.ts --email owner@example.com --role super_admin --yes
   ```

3. Sign in; the staff area asks for two-step sign-in. Then fill in **Admin → Shop settings**, including the bank transfer details (IBAN, bank, account name).

---

### If something goes wrong

- **Build error mentioning `DATABASE_URL`:** the database isn't connected, or not to all environments.
- **Build error "Invalid server environment":** a variable from step 2 is missing or misspelled. The error names it.
- **Sign-in says "invalid origin":** `BETTER_AUTH_URL` doesn't match the address you opened.
- **`vercel deploy` says the project isn't found:** the CLI is signed in to an account without access to the team. Sign in as the owner.
