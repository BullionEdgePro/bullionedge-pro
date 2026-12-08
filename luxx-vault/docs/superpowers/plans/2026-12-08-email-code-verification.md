# Email Code Verification Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Confirm a new account's email with a 6-digit code (plus a one-tap button) in an elegant Orvane email, entered on a six-box code page with a Paste button.

**Architecture:** Better Auth's `emailOTP` plugin (`overrideDefaultEmailVerification: true`) replaces the link email. One template carries the code box and a button to `/verify-email?email=…&code=…`, which fills the code page and submits itself. The same code page serves sign-up, sign-in-before-confirming and expired old links.

**Tech Stack:** Next.js 16.3, Better Auth 1.7.6 (`better-auth/plugins` `emailOTP`, `better-auth/client/plugins` `emailOTPClient`), React Email, Tailwind 4, Vitest, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-08-email-code-verification-design.md`

## Global Constraints

- Code: 6 digits, `expiresIn: 60 * 30`, `allowedAttempts: 5`, stored hashed.
- After confirming: signed in (`emailVerification.autoSignInAfterVerification` stays true), audit `auth.email_verified` still runs, lands on `/account?welcome=1` unless the page was given another `next` (same-origin paths only).
- No "Copy" button inside the email (mail apps block it). The email says "Press and hold to copy".
- Light email body under the velvet header (dark-mode safe). Brand colours: velvet `#17101F`, champagne `#D6B26E`.
- Old-brand guard and IBAN guard tests keep passing. Tests: tsc, eslint, vitest, then e2e specs one at a time.

## Review Focus

1. A pasted code with spaces or dashes ("482 917", "482-917") fills all six boxes. Pinned by `codeDigits` tests.
2. A `next` value pointing off-site (`https://evil.example`, `//evil.example`) must fall back to `/account?welcome=1`. Pinned by `safeNext` tests.
3. A used or expired code from the button shows a clear message and "Send a new code", never a blank page. Pinned in e2e (Task 3).
4. Someone who signs in before confirming gets a fresh code and the code page, not a dead end. Pinned in e2e.
5. The email's plain-text version carries the code, so text-only mail apps still work. Pinned in the template test.

---

### Task 1: Server side: the code email

**Files:**
- Modify: `src/lib/server/auth.ts` (plugins, rate limits), `src/lib/auth-client.ts` (client plugin)
- Modify: `src/lib/server/email/templates/layout.tsx` (refined frame), `src/lib/server/email/send.tsx`
- Rewrite: `src/lib/server/email/templates/verify-email.tsx`
- Create: `src/lib/verify-link.ts` (+ `src/lib/verify-link.test.ts`), `src/lib/server/email/templates/verify-email.test.ts`
- Modify: `src/app/dev/mailbox/page.tsx` (show the code with `data-testid="mail-code"`)

**Interfaces:**
- Produces: `verifyLink(baseUrl: string, email: string, code: string): string` → `${base}/verify-email?email=<enc>&code=<code>`.
- Produces: `sendVerificationCode(to: string, code: string): Promise<void>`, subject "Your Orvane code: 482917".
- Produces: `VerifyEmail({ code, url, baseUrl })`.

- [ ] Write `verify-link.test.ts`: encodes the email (`a+b@x.com` → `a%2Bb%40x.com`), strips a trailing slash from the base. Run it: it fails (no module).
- [ ] Write `verify-email.test.ts`: `render(<VerifyEmail code="482917" url=… baseUrl=…/>)` HTML contains "482917", the button href, and "Press and hold"; plain text contains "482917". Run it: it fails.
- [ ] Implement `verifyLink` and the template: a gold-framed code box (spaced digits), a champagne button "Confirm with one tap", "Works for 30 minutes", and the "didn't sign up" line. The layout gets a gold hairline under the header and a refined footer.
- [ ] In `auth.ts`, add `emailOTP({ otpLength: 6, expiresIn: 60 * 30, allowedAttempts: 5, storeOTP: "hashed", overrideDefaultEmailVerification: true, sendVerificationOnSignUp: true, sendVerificationOTP })`, sending only for `type === "email-verification"`. Remove `emailVerification.sendVerificationEmail`. Add rate rules `/email-otp/send-verification-otp` {600 s, 3} and `/email-otp/verify-email` {60 s, 10}. Add `emailOTPClient()` to the client.
- [ ] Mailbox: show the code from the text version (`/code[^0-9]*(\d{6})/i`) as `data-testid="mail-code"`.
- [ ] Tests pass, tsc clean. Commit: "Confirmation emails carry a 6-digit code in Orvane's new email frame".

### Task 2: The code page

**Files:**
- Create: `src/lib/code-input.ts` (+ test): `codeDigits(raw: string): string` (digits only, first 6) and `safeNext(raw: string | null): string` (a same-origin path, or `/account?welcome=1`).
- Create: `src/components/auth/code-entry.tsx`: six boxes (one `input` per digit, `inputMode="numeric"`, the first with `autocomplete="one-time-code"`), typing moves forward, backspace moves back, paste or "Paste code" fills all six, and the sixth digit submits. "Send a new code" with sending / sent / limited states.
- Rewrite: `src/app/(auth)/verify-email/verify-state.tsx`. With `?email` it shows the code entry (and with `?code` it fills and submits once). Without `?email` it asks for the email, then sends a code.
- Modify: `sign-up-form.tsx` `CheckInbox` → the code entry with `next = callbackFor(as)`. `sign-in-form.tsx`: on `EMAIL_NOT_VERIFIED`, send a code and go to `/verify-email?email=…`.

- [ ] `code-input.test.ts`: `codeDigits("482 917")`, `("482-917")` and `("4829170")` all give "482917"; `codeDigits("ab")` gives "". `safeNext("/account/verification")` is kept; `"https://evil.example"`, `"//evil.example"` and `null` give `/account?welcome=1`. Run: fails.
- [ ] Implement; tests pass; tsc and eslint clean. Commit: "Six boxes and a Paste button confirm your email on the site".

### Task 3: Browser tests and ship

- [ ] `e2e/auth.spec.ts`: after sign-up, read `mail-code` from the mailbox, type it into the boxes, and land on `/account?welcome=1` with the welcome heading. "Signing in before confirming" now expects the code page. Add a test: the email's button confirms a second account by itself. Add a test: a used code from the button shows "This code has expired or was already used" and "Send a new code".
- [ ] Run tsc, eslint, vitest, then each e2e spec one at a time. Commit, push, deploy with `npx vercel deploy --prod`, and check the live sign-up page.
