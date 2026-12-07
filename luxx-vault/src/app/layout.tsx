import type { Metadata, Viewport } from "next";
import { Cinzel, Plus_Jakarta_Sans } from "next/font/google";
import { ServiceWorkerRegistrar } from "@/components/install/sw-register";
import { ThemeProvider } from "@/components/theme-provider";
import { brand } from "@/config/brand";
import "./globals.css";

/** Display face: headings, prices, product names, wordmark (owner's choice, 30 Sep 2026). */
const cinzel = Cinzel({
  subsets: ["latin"],
  variable: "--font-cinzel",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin", "latin-ext"],
  variable: "--font-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: `${brand.siteName} Golds and Diamonds — ${brand.tagline.en}`,
    template: `%s · ${brand.siteName}`,
  },
  description: "Live gold prices in the Philippines, the official Luxx4less store, and a marketplace where every buyer and seller is ID-verified.",
};

export const viewport: Viewport = {
  themeColor: "#17101F",
  // Lets the tab bar sit above the iPhone home indicator (env(safe-area-inset-bottom)).
  viewportFit: "cover",
  colorScheme: "dark",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-AE" className={`dark ${cinzel.variable} ${jakarta.variable}`} suppressHydrationWarning>
      <body>
        <ThemeProvider>{children}</ThemeProvider>
        <ServiceWorkerRegistrar />
      </body>
    </html>
  );
}
