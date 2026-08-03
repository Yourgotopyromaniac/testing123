import type { Metadata } from "next";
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

export const metadata: Metadata = {
  title: "Testing123 — learn what to test",
  description:
    "Paste a component, get the test cases you should write and why and reveal code when you choose.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${neueMontreal.variable} ${fragmentSerif.variable}`}
    >
      <body className="min-h-dvh antialiased">
        {/* Without JS the hero intro never runs, so undo its pre-intro state.
            This lives in <body>, NOT a hand-written <head> — declaring <head>
            yourself suppresses Next's metadata injection, which had cost the
            page its charset, title, icons and viewport tag. With no viewport
            meta a phone lays out at 980px and scales down, so nothing read as
            responsive no matter what the CSS said. */}
        <noscript>
          <style>{`[data-landscape],[data-fade-in],[data-head-line]{opacity:1!important;visibility:visible!important}[data-line-inner],[data-head-line]{transform:none!important}`}</style>
        </noscript>
        {children}
        <Cursor />
      </body>
    </html>
  );
}
