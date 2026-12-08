/**
 * The logo travels inside each real email as an inline image (cid:), not as a
 * link to the website. Gmail blocks web images in Spam and for new senders,
 * which showed the logo as a broken picture (owner report, 8 Dec 2026).
 */
export const LOGO_CID = "orvane-logo";

export interface InlineImage {
  filename: string;
  /** Base64 bytes. */
  content: string;
  contentType: "image/png";
  cid: string;
}

/** Where the email layout points the logo by default (the dev mailbox shows it from here). */
export function logoUrl(baseUrl: string): string {
  return `${baseUrl.replace(/\/$/, "")}/icons/icon-192.png`;
}

/** Swaps the web logo for the copy carried inside the email, and returns that copy to attach. */
export function inlineLogo(html: string, baseUrl: string, pngBase64: string): { html: string; attachments: InlineImage[] } {
  const url = logoUrl(baseUrl);
  if (!html.includes(url)) return { html, attachments: [] };
  return {
    html: html.split(url).join(`cid:${LOGO_CID}`),
    attachments: [{ filename: "orvane.png", content: pngBase64, contentType: "image/png", cid: LOGO_CID }],
  };
}
