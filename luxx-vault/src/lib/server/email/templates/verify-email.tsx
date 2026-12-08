import { Button, Section, Text } from "@react-email/components";
import { EmailLayout, emailColors as c, emailStyles as s } from "./layout";

/** The sign-up confirmation: a 6-digit code to type or paste, and a button that confirms in one tap. */
export function VerifyEmail({ code, url, baseUrl }: { code: string; url: string; baseUrl: string }) {
  return (
    <EmailLayout preview={`Your code is ${code}. It works for 30 minutes.`} baseUrl={baseUrl}>
      <Text style={s.eyebrow}>Welcome to Orvane</Text>
      <Text style={s.h1}>Confirm your email</Text>
      <Text style={s.p}>Enter this code on the page you signed up on. Your code:</Text>

      <Section style={{ margin: "8px 0 6px", textAlign: "center" as const }}>
        <Text
          style={{
            display: "inline-block",
            margin: 0,
            padding: "18px 26px 18px 38px",
            border: `1px solid ${c.champagne}`,
            borderRadius: "14px",
            backgroundColor: c.cream,
            color: c.velvet,
            // Even-height digits read more clearly than Georgia's old-style figures.
            fontFamily: "'Helvetica Neue', Helvetica, Arial, sans-serif",
            fontSize: "36px",
            lineHeight: "1",
            letterSpacing: "12px",
            fontWeight: 600,
          }}
        >
          {code}
        </Text>
      </Section>
      <Text style={{ ...s.small, textAlign: "center" as const, margin: "0 0 28px" }}>Press and hold the code to copy it.</Text>

      <Section style={{ textAlign: "center" as const, margin: "0 0 28px" }}>
        <Button href={url} style={s.button}>
          Confirm with one tap
        </Button>
      </Section>

      <Text style={s.small}>The code works for 30 minutes. If it runs out, ask for a new one on the confirmation page.</Text>
      <Text style={s.small}>Didn&apos;t sign up? Ignore this email: nothing happens until the address is confirmed.</Text>
    </EmailLayout>
  );
}
