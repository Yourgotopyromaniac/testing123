import Link from "next/link";
import { ThemeSwitch } from "@/components/theme-switch";


export default function AppLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="min-h-dvh">
      <img
        src="/app/bg.svg"
        alt=""
        aria-hidden="true"
        data-app-mesh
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
          <div className="flex items-center gap-6">
            <Link
              href="/"
              data-cursor="link"
              className="nav-link text-[0.8125rem] text-ink"
            >
              Back to site
            </Link>
            <ThemeSwitch />
          </div>
        </div>
      </header>

      {children}
    </div>
  );
}
