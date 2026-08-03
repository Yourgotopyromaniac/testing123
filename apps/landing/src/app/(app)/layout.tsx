import Link from "next/link";

/**
 * App chrome — deliberately much quieter than the site nav, following the
 * investor-portal reference: a slim bar carrying just the mark and a way back,
 * on a hairline rule. No scroll behaviour, no centred menu, no CTA block.
 *
 * The wireframe mesh is FIXED to the bottom of the viewport, not absolute
 * within the page. Anchored to the page it sat at the bottom of the content
 * box, which on a long results page is several screens below the fold — it has
 * to stay put as a backdrop, which is what the portal does. It lives here
 * rather than on the page so every app route gets it.
 *
 * Shown whole, like the portal does — the summit reads through the copy rather
 * than being masked off. #d3d3d3 hairlines on white are light enough to carry
 * it, and the peak is the part worth seeing.
 */
export default function AppLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="min-h-dvh">
      <img
        src="/app/bg.svg"
        alt=""
        aria-hidden="true"
        className="pointer-events-none fixed bottom-0 left-1/2 z-0 w-full min-w-[1000px] -translate-x-1/2 select-none"
      />

      <header className="fixed inset-x-0 top-0 z-40 h-16 border-b border-hairline bg-paper">
        <div className="flex h-full items-center justify-between px-[2.5vw]">
          <Link
            href="/"
            data-cursor="link"
            className="text-[0.9375rem] font-semibold tracking-[0.22em] uppercase"
          >
            testing<span className="text-red">123</span>
          </Link>
          <Link
            href="/"
            data-cursor="link"
            className="nav-link text-[0.8125rem] text-ink"
          >
            Back to site
          </Link>
        </div>
      </header>

      {children}
    </div>
  );
}
