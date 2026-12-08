# Email confirmation by code, with an elegant email

Date: 8 Dec 2026. Asked for by Ralph: "make the UI and UX graphics more elegant, and a copy code to make it easier".

## Intent

Confirming an email after sign-up should feel like Orvane (velvet, gold, calm), and be easy on a phone.
Today it is a plain white email with a button and a long raw link, and nothing to copy.

## Goals

- The email shows a **6-digit code** in a large gold-framed box: easy to read, and one long-press copies it.
- The same email keeps a **one-tap button** that confirms without typing.
- The site's "Check your email" step becomes a **code page**: six boxes, a **Paste code** button, typing or pasting fills all six,
  and the phone keyboard can offer the code itself (`autocomplete="one-time-code"`).
- The email looks like Orvane: velvet header with the Solitaire logo, champagne gold accents, serif heading, a clean footer.

## Non-goals

- No change to passwords, two-factor, passkeys or the reset-password flow (the reset email may share the new look, nothing else).
- No SMS codes (SMS stays in test mode).

## Anti-goals

- A "Copy" button inside the email: mail apps block it, so it would be a dead button.
- Anything that makes confirming harder for someone who only taps the button.

## Approaches

- **A. Code plus button (picked by Ralph).** The sign-in library's own email-code feature (Better Auth `emailOTP`) replaces the link email.
- B. Keep the link only, restyled. Rejected: nothing to copy, and the link often opens in a different browser where the person isn't signed in.

## Decided

- Code: 6 digits, valid **30 minutes**, **5 wrong tries** then a new code is needed. "Send a new code" on the page, with the existing rate limit.
- Button: opens our code page with the code already filled in, and it confirms by itself.
  The person still sees the page, so a used or expired code shows a clear message and a "send a new code" action.
- After confirming, the person is signed in and lands on their account page with the welcome note, as today.
- Signing in with an unconfirmed email sends a fresh code and goes to the code page (today it sends a fresh link).
- Expired or used old links from before the change land on the code page, which offers a new code.

## My calls (correct any)

- The button link carries the email and code in the address, as today's link carries its token. Both expire the same way.
- The reset-password email gets the same new frame for consistency, but its content stays a link.
- The email is light-bodied (white card on a soft pearl background) under a velvet header. Fully dark emails turn
  unreadable in some mail apps' dark mode.

## Left to the builder

Exact spacing, sizes and wording within the look above. Tests: the auth browser test reads the code from the dev
mailbox and types it, and a second test confirms through the button.
