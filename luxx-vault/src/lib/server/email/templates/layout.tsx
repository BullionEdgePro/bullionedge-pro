import { Body, Container, Head, Html, Img, Preview, Section, Text } from "@react-email/components";
import type { ReactNode } from "react";
import { brand } from "@/config/brand";
import { logoUrl } from "@/lib/email-logo";

export const emailColors = {
  velvet: "#17101F",
  champagne: "#D6B26E",
  cream: "#FBF7EE",
  pearl: "#F4F1EA",
  ink: "#1C1A22",
  muted: "#6A6472",
  line: "#E7E1D4",
};
const c = emailColors;
const serif = "Georgia, 'Times New Roman', serif";

export const emailStyles = {
  eyebrow: { fontFamily: serif, fontSize: "12px", letterSpacing: "3px", textTransform: "uppercase" as const, color: "#A8843F", margin: "0 0 8px" },
  h1: { fontFamily: serif, fontSize: "28px", lineHeight: "1.25", color: c.ink, margin: "0 0 14px", fontWeight: 500 },
  p: { fontSize: "16px", lineHeight: "1.6", color: c.ink, margin: "0 0 16px" },
  small: { fontSize: "13px", lineHeight: "1.55", color: c.muted, margin: "0 0 8px" },
  button: {
    display: "inline-block",
    backgroundColor: c.velvet,
    color: c.champagne,
    fontWeight: 600,
    fontSize: "15px",
    letterSpacing: "0.5px",
    padding: "15px 32px",
    borderRadius: "999px",
    border: `1px solid ${c.champagne}`,
    textDecoration: "none",
  },
  code: { fontFamily: "Menlo, Consolas, monospace", fontSize: "13px", color: c.muted, wordBreak: "break-all" as const },
};

/** Shared frame: velvet band with the Solitaire and a gold hairline, a white card on warm pearl, a quiet footer. */
export function EmailLayout({ preview, baseUrl, children }: { preview: string; baseUrl: string; children: ReactNode }) {
  return (
    <Html lang="en">
      <Head />
      <Preview>{preview}</Preview>
      <Body style={{ backgroundColor: c.pearl, margin: 0, padding: "32px 12px", fontFamily: "'Helvetica Neue', Helvetica, Arial, sans-serif" }}>
        <Container style={{ maxWidth: "560px", margin: "0 auto", backgroundColor: "#FFFFFF", borderRadius: "18px", overflow: "hidden", border: `1px solid ${c.line}` }}>
          <Section style={{ backgroundColor: c.velvet, padding: "28px 36px", textAlign: "center" as const }}>
            <Img src={logoUrl(baseUrl)} width="44" height="44" alt="" style={{ display: "inline-block", verticalAlign: "middle", borderRadius: "10px" }} />
            <Text style={{ display: "inline-block", verticalAlign: "middle", margin: "0 0 0 14px", color: c.champagne, fontFamily: serif, fontSize: "20px", letterSpacing: "6px" }}>
              ORVANE
            </Text>
          </Section>
          <Section style={{ height: "2px", lineHeight: "2px", fontSize: "1px", backgroundColor: c.champagne }}>&nbsp;</Section>
          <Section style={{ padding: "36px 36px 28px" }}>{children}</Section>
          <Section style={{ padding: "20px 36px 28px", backgroundColor: c.cream, borderTop: `1px solid ${c.line}` }}>
            <Text style={{ ...emailStyles.small, color: c.ink, fontFamily: serif, letterSpacing: "1px" }}>
              {brand.publicName} · {brand.location.city}, {brand.location.country}
            </Text>
            <Text style={emailStyles.small}>
              We will never ask for your password, codes or bank details by chat, SMS or phone. If a message claims to be from us and asks for these,
              report it on our website.
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}
