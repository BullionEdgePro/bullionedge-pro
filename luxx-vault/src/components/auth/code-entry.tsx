"use client";

import Link from "next/link";
import { ClipboardPaste, MailCheck } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { FormAlert } from "@/components/ui/field";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/cn";
import { CODE_LENGTH, codeDigits } from "@/lib/code-input";

type Props = {
  email: string;
  /** Where to go once confirmed (already checked to be a path on this site). */
  next: string;
  /** A code from the email's one-tap button: filled in and confirmed straight away. */
  initialCode?: string;
};

const EMPTY = Array.from({ length: CODE_LENGTH }, () => "");

/**
 * Email confirmation by code: six boxes that take typing, pasting or the phone
 * keyboard's suggested code, a Paste button, and "send a new code".
 */
export function CodeEntry({ email, next, initialCode }: Props) {
  const router = useRouter();
  const boxes = useRef<(HTMLInputElement | null)[]>([]);
  const tried = useRef<string | null>(null);
  const [digits, setDigits] = useState<string[]>(() => spread(codeDigits(initialCode ?? "")));
  const [status, setStatus] = useState<"idle" | "checking" | "done">("idle");
  const [error, setError] = useState<string | null>(null);
  const [pasteHint, setPasteHint] = useState(false);
  const [resend, setResend] = useState<"idle" | "sending" | "sent" | "limited">("idle");

  async function confirm(code: string, fromLink = false) {
    if (code.length !== CODE_LENGTH || tried.current === code) return;
    tried.current = code;
    setStatus("checking");
    setError(null);
    const { error } = await authClient.emailOtp.verifyEmail({ email, otp: code });
    if (!error) {
      setStatus("done");
      router.push(next);
      router.refresh();
      return;
    }
    setStatus("idle");
    if (error.status === 429) setError("Too many tries. Please wait a minute, then try again.");
    else if (error.code === "TOO_MANY_ATTEMPTS") setError("That code was entered wrongly too many times. Send a new code below.");
    else if (fromLink || error.code === "OTP_EXPIRED") setError("This code has expired or was already used. Send a new code below.");
    else setError("That code isn't right. Check it against the email and try again.");
  }

  // A code from the email's button confirms by itself, once.
  useEffect(() => {
    const code = codeDigits(initialCode ?? "");
    // Sending the code to the server is the effect's job; its "checking" state is part of that request.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (code.length === CODE_LENGTH) void confirm(code, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- run once for the code in the link
  }, []);

  function fill(from: number, value: string) {
    const clean = codeDigits(value);
    const nextDigits = [...digits];
    if (clean.length > 1) {
      // A pasted or suggested code fills every box from the start.
      clean.split("").forEach((d, i) => (nextDigits[i] = d));
      for (let i = clean.length; i < CODE_LENGTH; i++) nextDigits[i] = "";
      boxes.current[Math.min(clean.length, CODE_LENGTH - 1)]?.focus();
    } else {
      nextDigits[from] = clean;
      if (clean && from < CODE_LENGTH - 1) boxes.current[from + 1]?.focus();
    }
    setDigits(nextDigits);
    setError(null);
    void confirm(nextDigits.join(""));
  }

  async function pasteFromClipboard() {
    try {
      const text = await navigator.clipboard.readText();
      if (codeDigits(text).length) fill(0, text);
      else setPasteHint(true);
    } catch {
      setPasteHint(true);
    }
  }

  async function sendNew() {
    setResend("sending");
    const { error } = await authClient.emailOtp.sendVerificationOtp({ email, type: "email-verification" });
    setResend(error?.status === 429 ? "limited" : "sent");
    if (!error) {
      tried.current = null;
      setDigits(EMPTY);
      setError(null);
      boxes.current[0]?.focus();
    }
  }

  const code = digits.join("");

  return (
    <div className="grid gap-6">
      <div className="grid gap-3">
        <span className="grid size-14 place-items-center rounded-full border border-champagne/40 bg-champagne/10">
          <MailCheck className="size-7 text-gold-large" aria-hidden />
        </span>
        <h1 className="text-3xl">Check your email</h1>
        <p className="text-muted">
          We sent a 6-digit code to <strong className="break-all text-fg">{email}</strong>. Enter it below, or tap the button in the email.
        </p>
      </div>

      <form
        className="grid gap-5"
        onSubmit={(e) => {
          e.preventDefault();
          tried.current = null;
          void confirm(code);
        }}
      >
        <div role="group" aria-label="Confirmation code" className="flex items-center justify-between gap-2 sm:justify-start sm:gap-3">
          {digits.map((d, i) => (
            <span key={i} className="contents">
              {i === CODE_LENGTH / 2 && <span aria-hidden className="h-px w-3 shrink-0 bg-champagne/50 sm:w-4" />}
              <input
                ref={(el) => {
                  boxes.current[i] = el;
                }}
                value={d}
                onChange={(e) => fill(i, e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Backspace" && !d && i > 0) boxes.current[i - 1]?.focus();
                  if (e.key === "ArrowLeft" && i > 0) boxes.current[i - 1]?.focus();
                  if (e.key === "ArrowRight" && i < CODE_LENGTH - 1) boxes.current[i + 1]?.focus();
                }}
                onPaste={(e) => {
                  e.preventDefault();
                  fill(i, e.clipboardData.getData("text"));
                }}
                onFocus={(e) => e.target.select()}
                inputMode="numeric"
                autoComplete={i === 0 ? "one-time-code" : "off"}
                aria-label={`Digit ${i + 1} of ${CODE_LENGTH}`}
                disabled={status !== "idle"}
                className={cn(
                  "size-12 min-w-0 rounded-xl border bg-surface text-center font-display text-2xl text-fg tabular transition-colors sm:size-14 sm:text-3xl",
                  "focus:border-gold focus:ring-2 focus:ring-gold/30 focus:outline-none disabled:opacity-60",
                  d ? "border-champagne/70" : "border-line",
                  error && "border-danger/60",
                )}
              />
            </span>
          ))}
        </div>

        {error && <FormAlert>{error}</FormAlert>}
        {pasteHint && !error && <FormAlert tone="info">Your browser didn&apos;t let us read the clipboard. Press and hold the first box and choose Paste.</FormAlert>}
        {resend === "sent" && <FormAlert tone="success">A new code is on its way. It replaces the old one.</FormAlert>}
        {resend === "limited" && <FormAlert>Please wait a few minutes before asking for another code.</FormAlert>}

        <div className="grid gap-3 sm:grid-cols-2">
          <Button type="button" variant="secondary" size="lg" onClick={pasteFromClipboard} disabled={status !== "idle"}>
            <ClipboardPaste className="size-4" aria-hidden /> Paste code
          </Button>
          <Button type="submit" size="lg" disabled={status !== "idle" || code.length !== CODE_LENGTH}>
            {status === "checking" ? "Confirming…" : status === "done" ? "Confirmed" : "Confirm"}
          </Button>
        </div>
      </form>

      <div className="grid gap-2 border-t border-line pt-5 text-sm">
        <p className="text-muted">
          Didn&apos;t get it? Check Spam or Promotions.{" "}
          <button type="button" onClick={sendNew} disabled={resend === "sending"} className="font-semibold text-gold underline-offset-2 hover:underline disabled:opacity-60">
            {resend === "sending" ? "Sending…" : "Send a new code"}
          </button>
        </p>
        <p className="text-muted">
          Already confirmed?{" "}
          <Link href="/sign-in" className="font-semibold text-gold underline-offset-2 hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}

function spread(code: string): string[] {
  return Array.from({ length: CODE_LENGTH }, (_, i) => code[i] ?? "");
}
