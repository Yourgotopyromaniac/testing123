"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap, ScrollTrigger } from "@/lib/gsap";

const LINKS = ["How it works", "Concepts", "Stack", "Contact"];

/**
 * Fixed top nav (§1): wordmark left, menu links centred, solid dark CTA block
 * flush into the top-right corner.
 *
 * Geometry measured off the reference at 0:02.4 (÷1.25 for the capture's 125%
 * zoom): the bar is 80px tall, the link row spans 496–1039 with its centre on
 * 768 — i.e. centred on the VIEWPORT, not tucked against the CTA — a hairline
 * divider sits at 1212, and the CTA block runs 1306→1536.
 *
 * The links are absolutely positioned rather than laid out between the wordmark
 * and the CTA, so their centre stays on the viewport centre regardless of how
 * wide those two grow.
 *
 * The bar is direction-aware, not static: parked at the top of the hero, gone
 * the moment you scroll down, back the moment you scroll up.
 */
export function Nav() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const header = root.current;
      if (!header) return;

      // The transparent/solid swap runs regardless of motion preference — with
      // reduced motion the bar never slides, so it is always on screen and
      // still needs a field under it once past the hero.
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
        // Some zones suppress the bar outright, whatever the scroll direction —
        // the strategy panels are an immersive pinned run and the reference
        // never shows it there. Marked with [data-nav-hidden] rather than named
        // here, so any future section can opt in.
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
            // Held open over the hero; below that it simply follows direction.
            if (self.scroll() <= 4) set(false);
            else set(self.direction === 1);
          },
        });

        // document.querySelectorAll, NOT gsap.utils.toArray: useGSAP runs this
        // inside a gsap.context scoped to the <header>, and selector strings
        // resolve within that scope — so a selector for an element elsewhere in
        // the page silently matched nothing and the lock never engaged.
        const zones = Array.from(
          document.querySelectorAll<HTMLElement>("[data-nav-hidden]"),
        ).map((el) =>
            ScrollTrigger.create({
              trigger: el,
              start: "top top",
              end: "bottom bottom",
              onToggle: (self) => {
                locked = self.isActive;
                // Reflected for debugging and for any CSS that wants it.
                header.dataset.navLock = String(locked);
                set(locked);
              },
            }),
          );

        // Keyboard users must not tab into a bar that is off-screen — this
        // overrides the lock, since an unreachable focused link is worse.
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
        {/* Two-line lockup, echoing the reference's TRESMARES / CAPITAL
            proportions — the sub-line is what earns the bar its height. */}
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
