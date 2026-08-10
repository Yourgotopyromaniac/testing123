"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { ThemeSwitch } from "@/components/theme-switch";

const LINKS = ["How it works", "Concepts", "Stack", "Contact"];

export function Nav() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const header = root.current;
      if (!header) return;
      const field = ScrollTrigger.create({
        start: 0,
        end: () => ScrollTrigger.maxScroll(window),
        onUpdate: (self) => {
          header.dataset.solid = String(
            self.scroll() > window.innerHeight * 0.9,
          );
        },
      });

      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        const slide = gsap.quickTo(header, "yPercent", {
          duration: 0.45,
          ease: "power3.out",
        });

        let hidden = false;
        let locked = false;
        const set = (hide: boolean, force = false) => {
          const want = force ? hide : locked || hide;
          if (want === hidden) return;
          hidden = want;
          slide(want ? -100 : 0);
        };

        const st = ScrollTrigger.create({
          start: 0,
          end: () => ScrollTrigger.maxScroll(window),
          onUpdate: (self) => {
            if (self.scroll() <= 4) set(false);
            else set(self.direction === 1);
          },
        });
        const zones = Array.from(
          document.querySelectorAll<HTMLElement>("[data-nav-hidden]"),
        ).map((el) =>
            ScrollTrigger.create({
              trigger: el,
              start: "top top",
              end: "bottom bottom",
              onToggle: (self) => {
                locked = self.isActive;
                header.dataset.navLock = String(locked);
                set(locked);
              },
            }),
          );

        const reveal = () => set(false, true);
        header.addEventListener("focusin", reveal);

        return () => {
          st.kill();
          zones.forEach((z) => z.kill());
          header.removeEventListener("focusin", reveal);
        };
      });

      return () => field.kill();
    },
    { scope: root },
  );

  return (
    <header
      ref={root}
      data-nav
      className="fixed inset-x-0 top-0 z-40 h-20 will-change-transform"
    >
      <div className="relative flex h-full items-stretch">
        <a
          href="#top"
          data-cursor="link"
          className="flex flex-col justify-center gap-1.5 pl-[2.5vw] leading-none"
        >
          <span className="text-[0.9375rem] font-semibold tracking-[0.22em] uppercase">
            testing<span className="text-red">123</span>
          </span>
          <span className="text-[0.5rem] tracking-[0.4em] text-ink-muted uppercase">
            Learn what to test
          </span>
        </a>

        <nav className="absolute top-1/2 left-1/2 hidden -translate-x-1/2 -translate-y-1/2 items-center gap-9 lg:flex">
          {LINKS.map((label) => (
            <a
              key={label}
              href="#"
              data-cursor="link"
              className="nav-link text-[0.875rem] whitespace-nowrap text-ink"
            >
              {label}
            </a>
          ))}
        </nav>

        <div className="ml-auto flex items-stretch">
          <span
            aria-hidden="true"
            className="hidden w-px shrink-0 bg-hairline lg:block"
          />
          <span className="hidden items-center px-7 text-[0.8125rem] text-ink-muted lg:flex">
            EN
          </span>
          <span
            aria-hidden="true"
            className="hidden w-px shrink-0 bg-hairline lg:block"
          />
          <div className="flex items-center px-4 lg:px-5">
            <ThemeSwitch />
          </div>
          <a
            href="/app"
            data-cursor="link"
            className="flex items-center bg-ink px-[4.25rem] text-[0.875rem] font-medium whitespace-nowrap text-paper"
          >
            Try the app
          </a>
        </div>
      </div>
    </header>
  );
}
