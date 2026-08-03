import type { Metadata } from "next";
import localFont from "next/font/local";
import { Cursor } from "@/components/cursor";
import "./globals.css";

/**
 * The reference's own faces, lifted per §10 — PP Neue Montreal for everything
 * and PP Fragment Serif for the stat numerals. §1 planned Archivo and Playfair
 * Display as Google stand-ins "unless lifted WOFF2s are supplied"; they now are,
 * so `next/font/local` replaces `next/font/google`.
 *
 * Both are commercial faces (Pangram Pangram). The spec's ground rule scopes
 * this to a demo that will never be hosted — if that changes, these are the
 * first things to swap back out.
 */
// The const name becomes the registered font-family, so these are named
// explicitly: `serif` would have collided with the CSS generic keyword.
const neueMontreal = localFont({
  src: [
    { path: "../fonts/PPNeueMontreal-Regular.woff2", weight: "400", style: "normal" },
    { path: "../fonts/PPNeueMontreal-Medium.woff2", weight: "500", style: "normal" },
    { path: "../fonts/PPNeueMontreal-Bold.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-sans-local",
  display: "swap",
  // Keeps the pre-swap layout close, so the ghost-reveal headlines don't
  // reflow under a scrub that has already measured them.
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

export const metadata: Metadata = {
  title: "Testing123 — learn what to test",
  description:
    "Paste a component, get the test cases you should write and why and reveal code when you choose.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${neueMontreal.variable} ${fragmentSerif.variable}`}>
      <head>
        {/* Without JS the hero intro never runs, so undo its pre-intro state. */}
        <noscript>
          <style>{`[data-landscape],[data-fade-in]{opacity:1!important;visibility:visible!important}[data-line-inner]{transform:none!important}`}</style>
        </noscript>
      </head>
      <body className="min-h-dvh antialiased">
        {children}
        <Cursor />
      </body>
    </html>
  );
}
