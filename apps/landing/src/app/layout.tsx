import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Cursor } from "@/components/cursor";
import "./globals.css";

const neueMontreal = localFont({
  src: [
    {
      path: "../fonts/PPNeueMontreal-Regular.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "../fonts/PPNeueMontreal-Medium.woff2",
      weight: "500",
      style: "normal",
    },
    {
      path: "../fonts/PPNeueMontreal-Bold.woff2",
      weight: "700",
      style: "normal",
    },
  ],
  variable: "--font-sans-local",
  display: "swap",
  fallback: ["ui-sans-serif", "system-ui", "sans-serif"],
});

const fragmentSerif = localFont({
  src: "../fonts/PPFragment-SerifRegular.woff2",
  weight: "400",
  style: "normal",
  variable: "--font-serif-local",
  display: "swap",
  fallback: ["ui-serif", "Georgia", "serif"],
});

const TITLE = "Testing123 — learn what to test";
const DESCRIPTION =
  "Paste a component, get the test cases you should write and why and reveal code when you choose.";

/**
 * Absolute base for Open Graph and Twitter URLs — relative paths are ignored by
 * every scraper, so `metadataBase` is what turns /meta.png into a real link.
 *
 * VERCEL_PROJECT_PRODUCTION_URL is the stable production domain rather than
 * VERCEL_URL, which is per-deployment and would point previews at themselves.
 * Set NEXT_PUBLIC_SITE_URL to override once there is a custom domain.
 */
const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: TITLE,
  description: DESCRIPTION,
  openGraph: {
    type: "website",
    siteName: "Testing123",
    title: TITLE,
    description: DESCRIPTION,
    url: "/",
    locale: "en_GB",
    images: [
      {
        url: "/meta.png",
        width: 1898,
        height: 1080,
        alt: "Testing123 — the Switch Libraries panel: 'Learn to Test' set over a red angular glyph and a dried-flower silhouette, with the supported runners listed alongside.",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: ["/meta.png"],
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0e0e0f" },
  ],
};

const THEME_SCRIPT = `try{var d=document.documentElement,c=localStorage.getItem("theme");if(c!=="light"&&c!=="dark")c="system";d.dataset.themeChoice=c;d.dataset.theme=c==="system"?(window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"):c}catch(e){var r=document.documentElement;r.dataset.themeChoice="system";r.dataset.theme="light"}`;

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${neueMontreal.variable} ${fragmentSerif.variable}`}
    >
      <body className="min-h-dvh antialiased">
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        <noscript>
          <style>{`[data-landscape],[data-fade-in],[data-head-line]{opacity:1!important;visibility:visible!important}[data-line-inner],[data-head-line]{transform:none!important}`}</style>
        </noscript>
        {children}
        <Cursor />
      </body>
    </html>
  );
}
