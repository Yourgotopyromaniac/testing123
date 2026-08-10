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

export const metadata: Metadata = {
  title: "Testing123 — learn what to test",
  description:
    "Paste a component, get the test cases you should write and why and reveal code when you choose.",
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
