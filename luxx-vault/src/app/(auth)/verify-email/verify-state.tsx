"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { CodeEntry } from "@/components/auth/code-entry";
import { Button } from "@/components/ui/button";
import { Field, FormAlert, Input } from "@/components/ui/field";
import { authClient } from "@/lib/auth-client";
import { safeNext } from "@/lib/code-input";

/**
 * The confirmation page. With ?email it is the code page (and with &code, from
 * the email's button, it confirms by itself). Without one, as when an old
 * confirmation link has expired, it asks for the email and sends a new code.
 */
export function VerifyEmailState() {
  const params = useSearchParams();
  const next = safeNext(params.get("next"));
  const [email, setEmail] = useState(params.get("email") ?? "");
  const [sentTo, setSentTo] = useState<string | null>(params.get("email"));
  const [state, setState] = useState<"idle" | "sending" | "limited">("idle");

  if (sentTo) return <CodeEntry key={sentTo} email={sentTo} next={next} initialCode={params.get("code") ?? undefined} />;

  async function send(e: React.FormEvent) {
    e.preventDefault();
    const address = email.trim().toLowerCase();
    if (!address) return;
    setState("sending");
    const { error } = await authClient.emailOtp.sendVerificationOtp({ email: address, type: "email-verification" });
    if (error?.status === 429) return setState("limited");
    setState("idle");
    setSentTo(address);
  }

  return (
    <form onSubmit={send} className="grid gap-5">
      <h1 className="text-3xl">{params.get("error") ? "That link has expired" : "Confirm your email"}</h1>
      <p className="text-muted">Enter the email you signed up with and we&apos;ll send you a 6-digit code.</p>
      {state === "limited" && <FormAlert>Please wait a few minutes before asking again.</FormAlert>}
      <Field label="Email">
        {(p) => <Input {...p} type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />}
      </Field>
      <Button type="submit" size="lg" disabled={state === "sending"}>
        {state === "sending" ? "Sending…" : "Send me a code"}
      </Button>
      <Link href="/sign-in" className="text-center text-sm font-semibold text-gold underline-offset-2 hover:underline">
        Back to sign in
      </Link>
    </form>
  );
}
