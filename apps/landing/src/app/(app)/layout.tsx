import Link from "next/link";

/**
 * App chrome — deliberately much quieter than the site nav, following the
 * investor-portal reference: a slim bar carrying just the mark and a way back,
 * on a hairline rule. No scroll behaviour, no centred menu, no CTA block.
 */
export default function AppLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="min-h-dvh">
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
