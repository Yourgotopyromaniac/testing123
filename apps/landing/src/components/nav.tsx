"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { ThemeSwitch } from "@/components/theme-switch";

// "Concepts" is gone: there is no such section to reach. The rest are in page
// order, and every href resolves to a real id.
const LINKS = [
  { label: "How it works", href: "#how-it-works" },
  { label: "Stack", href: "#stack" },
  { label: "Team", href: "#team" },
  { label: "Contact", href: "#contact" },
];

export function Nav() {
  const root = useRef<HTMLElement>(null);
  const drawer = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const openRef = useRef(false);
  const pastHero = useRef(false);
  const play = useRef<(show: boolean) => void>(() => {});

  useGSAP(
    () => {
      const header = root.current;
      const panel = drawer.current;
      if (!header || !panel) return;
      const items = Array.from(panel.querySelectorAll("[data-menu-item]"));
      const [barTop, barBottom] = Array.from(
        header.querySelectorAll("[data-menu-bar]"),
      );

      const syncSolid = () => {
        header.dataset.solid = String(pastHero.current || openRef.current);
      };
      const field = ScrollTrigger.create({
        start: 0,
        end: () => ScrollTrigger.maxScroll(window),
        onUpdate: (self) => {
          pastHero.current = self.scroll() > window.innerHeight * 0.9;
          syncSolid();
        },
      });

      const reduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      const t = (s: number) => (reduced ? 0 : s);

      // The closed position comes from CSS as translateY(-100%); left alone,
      // GSAP reads that back as a pixel y and adds yPercent on top of it.
      gsap.set(panel, { yPercent: -100, y: 0 });

      play.current = (show) => {
        syncSolid();
        document.documentElement.classList.toggle("menu-open", show);
        gsap.killTweensOf([panel, items, barTop, barBottom]);

        if (show) {
          gsap.set(panel, { visibility: "visible" });
          gsap.to(panel, {
            yPercent: 0,
            duration: t(0.55),
            ease: "power3.out",
          });
          gsap.to(items, {
            autoAlpha: 1,
            duration: t(0.45),
            stagger: t(0.055),
            delay: t(0.26),
            ease: "power2.out",
          });
        } else {
          gsap.to(items, {
            autoAlpha: 0,
            duration: t(0.22),
            ease: "power2.out",
          });
          gsap.to(panel, {
            yPercent: -100,
            duration: t(0.5),
            delay: t(0.1),
            ease: "power3.out",
            onComplete: () => gsap.set(panel, { visibility: "hidden" }),
          });
        }

        gsap.to(barTop, {
          y: show ? 3.5 : 0,
          rotate: show ? 45 : 0,
          duration: t(0.4),
          ease: "power3.out",
        });
        gsap.to(barBottom, {
          y: show ? -3.5 : 0,
          rotate: show ? -45 : 0,
          duration: t(0.4),
          ease: "power3.out",
        });
      };

      const mm = gsap.matchMedia();

      mm.add("(min-width: 64rem)", () => {
        if (!openRef.current) return;
        openRef.current = false;
        setOpen(false);
        play.current(false);
      });

      mm.add("(prefers-reduced-motion: no-preference)", () => {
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

      return () => {
        field.kill();
        document.documentElement.classList.remove("menu-open");
      };
    },
    { scope: root },
  );

  const toggle = () => {
    const next = !openRef.current;
    openRef.current = next;
    setOpen(next);
    play.current(next);
  };

  const close = () => {
    if (!openRef.current) return;
    openRef.current = false;
    setOpen(false);
    play.current(false);
  };

  return (
    <>
      <header
        ref={root}
        data-nav
        className="fixed inset-x-0 top-0 z-40 h-20 will-change-transform"
      >
        <div className="relative flex h-full items-stretch">
          <Link
            href="/"
            data-cursor="link"
            onClick={close}
            className="flex flex-col justify-center gap-1.5 pl-[5vw] leading-none lg:pl-[2.5vw]"
          >
            <span className="text-[0.9375rem] font-semibold tracking-[0.22em] uppercase">
              testing<span className="text-red">123</span>
            </span>
            <span className="hidden text-[0.5rem] tracking-[0.4em] text-ink-muted uppercase lg:block">
              Learn what to test
            </span>
          </Link>

          <nav className="absolute top-1/2 left-1/2 hidden -translate-x-1/2 -translate-y-1/2 items-center gap-9 lg:flex">
            {LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                data-cursor="link"
                className="nav-link text-[0.875rem] whitespace-nowrap text-ink"
              >
                {link.label}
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
              className="hidden items-center bg-ink px-[4.25rem] text-[0.875rem] font-medium whitespace-nowrap text-paper lg:flex"
            >
              Try the app
            </a>

            <button
              type="button"
              onClick={toggle}
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? "Close menu" : "Open menu"}
              className="grid w-[5vw] min-w-14 place-items-center lg:hidden"
            >
              <span aria-hidden="true" className="relative block h-2 w-6">
                <span
                  data-menu-bar
                  className="absolute inset-x-0 top-0 block h-px bg-ink"
                />
                <span
                  data-menu-bar
                  className="absolute inset-x-0 bottom-0 block h-px bg-ink"
                />
              </span>
            </button>
          </div>
        </div>
      </header>

      <div
        ref={drawer}
        id="mobile-menu"
        data-drawer
        data-lenis-prevent
        className="fixed inset-x-0 top-20 bottom-0 z-[35] flex flex-col bg-paper lg:hidden"
      >
        <nav className="flex flex-col items-start px-[5vw] pt-8">
          {LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              data-menu-item
              onClick={close}
              className="py-1.5 text-[2rem] leading-[1.3] tracking-tight"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <span
          data-menu-item
          className="mt-auto px-[5vw] pb-8 text-[0.8125rem] text-ink-muted"
        >
          EN
        </span>

        <a
          href="/app"
          onClick={close}
          className="grid h-16 shrink-0 place-items-center bg-ink text-[0.875rem] font-medium text-paper"
        >
          Try the app
        </a>
      </div>
    </>
  );
}
