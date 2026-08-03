"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { GhostHeadline } from "@/components/ghost-headline";
import { LIBRARIES } from "@/lib/libraries";

const LEGAL = [
  "Legal notice",
  "Privacy policy",
  "Cookies policy",
  "Accessibility",
];
const IDLE_SPEED = 0.35;
const VELOCITY_GAIN = 0.0016;
const MAX_SPEED = 9;

export function Footer() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);

      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        const track = q("[data-marquee-track]")[0];
        if (!track) return;

        const loop = gsap.to(track, {
          xPercent: -50,
          duration: 26,
          ease: "none",
          repeat: -1,
        });
        loop.totalTime(1e5);
        loop.timeScale(-IDLE_SPEED);
        let dir = 1;
        let settle: ReturnType<typeof setTimeout>;

        const st = ScrollTrigger.create({
          onUpdate: (self) => {
            dir = self.direction;
            const speed = Math.min(
              IDLE_SPEED + Math.abs(self.getVelocity()) * VELOCITY_GAIN,
              MAX_SPEED,
            );
            gsap.to(loop, {
              timeScale: -speed * dir,
              duration: 0.2,
              overwrite: true,
            });

            clearTimeout(settle);
            settle = setTimeout(() => {
              gsap.to(loop, {
                timeScale: -IDLE_SPEED * dir,
                duration: 0.9,
                overwrite: true,
              });
            }, 180);
          },
        });

        return () => {
          clearTimeout(settle);
          st.kill();
          loop.kill();
        };
      });
    },
    { scope: root },
  );

  return (
    <footer
      ref={root}
      data-panel
      id="contact"
      className="relative z-10 border-t border-hairline pt-[12vh]"
    >
      <GhostHeadline
        text="Ready to know what to test?"
        className="mx-auto max-w-3xl px-6 text-center text-[clamp(2rem,3.98vw,5rem)] leading-[1.1] font-medium tracking-tight"
      />
      <div className="mt-[5.5rem] text-center">
        <a
          href="mailto:hello@testing123.dev"
          data-cursor="link"
          className="link-underline text-[clamp(0.95rem,1.15vw,1.15rem)]"
        >
          Contact us
        </a>
      </div>

      <div
        data-marquee
        className="mt-[9vh] overflow-x-clip motion-reduce:overflow-x-auto"
      >
        {/* The loop is a flat xPercent:-50, so the track has to be exactly two
            copies AND half its width has to land on a tile edge. With `gap`
            alone the trailing gap is missing, making the halfway point fall
            half a gap short — invisible while the tiles were blank, obvious now
            that they carry different words. pr-[7vw] supplies that last gap. */}
        <ul
          data-marquee-track
          className="flex w-max items-center gap-[7vw] pr-[7vw] motion-reduce:gap-8 motion-reduce:pr-0"
        >
          {[...LIBRARIES, ...LIBRARIES].map((name, i) => (
            <li
              key={i}
              aria-hidden="true"
              className="grid h-[5.5rem] w-[7.5rem] shrink-0 place-items-center border border-hairline bg-white px-2 text-center text-[0.8125rem] leading-[1.2] font-medium text-red"
            >
              {name}
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-[7vh] flex items-center justify-center gap-3">
        <a
          href="#contact"
          data-cursor="link"
          aria-label="LinkedIn"
          className="grid size-11 place-items-center rounded-full border border-hairline transition-colors hover:border-ink"
        >
          <svg
            viewBox="0 0 24 24"
            className="size-4 fill-ink"
            aria-hidden="true"
          >
            <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9h4v12H3V9Zm6 0h3.8v1.65h.05A4.17 4.17 0 0 1 16.6 8.7c4 0 4.74 2.5 4.74 5.77V21h-4v-5.6c0-1.34-.03-3.07-1.9-3.07-1.9 0-2.19 1.46-2.19 2.97V21H9V9Z" />
          </svg>
        </a>
        <a
          href="mailto:hello@testing123.dev"
          data-cursor="link"
          aria-label="Email"
          className="grid size-11 place-items-center rounded-full border border-hairline transition-colors hover:border-ink"
        >
          <svg
            viewBox="0 0 24 24"
            className="size-4 stroke-ink"
            fill="none"
            strokeWidth="1.6"
            aria-hidden="true"
          >
            <rect x="2.5" y="5" width="19" height="14" />
            <path d="m3 6 9 7 9-7" />
          </svg>
        </a>
      </div>

      <div className="mt-[9vh] flex flex-wrap items-center justify-between gap-x-16 gap-y-4 border-t border-hairline px-[5vw] py-10 text-[0.875rem]">
        <ul className="flex flex-wrap gap-x-16 gap-y-3">
          {LEGAL.map((item) => (
            <li key={item}>
              <a
                href="#contact"
                data-cursor="link"
                className="nav-link text-ink"
              >
                {item}
              </a>
            </li>
          ))}
        </ul>
        <p className="text-ink-muted">
          © {new Date().getFullYear()} Testing123 — a demo build.
        </p>
      </div>
    </footer>
  );
}
