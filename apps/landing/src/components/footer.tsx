"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { GhostHeadline } from "@/components/ghost-headline";

/**
 * Footer — spec §4.7, reference 0:32–0:35: ghost-reveal closing headline,
 * underlined contact link, a strip of small photos, two circular icon buttons,
 * then a hairline-separated legal row.
 *
 * The strip photos are the reference's interior shots, which weren't among the
 * lifted assets — same treatment as the carousel cards, empty blocks in the
 * house style until real ones land.
 */

const LEGAL = [
  "Legal notice",
  "Privacy policy",
  "Cookies policy",
  "Accessibility",
];

/** Base marquee speed, in timeScale units — the idle drift with no scrolling. */
const IDLE_SPEED = 0.35;
/** How hard scroll velocity kicks the marquee. */
const VELOCITY_GAIN = 0.0016;
/** Ceiling, so a violent flick doesn't turn the strip into a blur. */
const MAX_SPEED = 9;

export function Footer() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);

      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        const track = q("[data-marquee-track]")[0];
        if (!track) return;

        // The strip is rendered twice, so shifting one full copy's width lands
        // back on an identical frame — the loop is seamless with no wrapping
        // maths per tick.
        const loop = gsap.to(track, {
          xPercent: -50,
          duration: 26,
          ease: "none",
          repeat: -1,
        });

        // Default drift is forwards — the direction a downward scroll sends it.
        // Two things are needed for that. The playhead is seeded far along the
        // repeat, because "forwards" here is a NEGATIVE timeScale (the tween's
        // own forward direction walks the track left), and a reversing tween
        // sitting at time 0 has nowhere to go and simply stalls. Then the idle
        // speed is applied, since the tween would otherwise start at timeScale
        // 1 — full speed, and the wrong way — until the first scroll event.
        loop.totalTime(1e5);
        loop.timeScale(-IDLE_SPEED);

        // Direction of travel follows scroll direction, and the magnitude
        // follows scroll velocity: a hard flick throws it, then it eases back
        // to the idle drift. ScrollTrigger reports px/sec and signs it for us.
        //
        // Settling back to idle is a debounced tween, NOT a per-tick clamp. A
        // clamp that re-asserted the idle speed whenever |timeScale| was small
        // caught the ramp as it crossed zero — and since Math.sign(0) is 0, it
        // resolved to the default direction every time. Scrolling up worked
        // (it ramps away from zero) while scrolling down never escaped the
        // clamp, so the strip only ever moved one way.
        let dir = 1;
        let settle: ReturnType<typeof setTimeout>;

        const st = ScrollTrigger.create({
          onUpdate: (self) => {
            dir = self.direction;
            const speed = Math.min(
              IDLE_SPEED + Math.abs(self.getVelocity()) * VELOCITY_GAIN,
              MAX_SPEED,
            );
            // Negated: the tween's forward direction walks the track LEFT
            // (xPercent → -50), and scrolling *down* should send it RIGHT.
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

      {/* Clears the 60px the ghost headline is translated down by mid-reveal —
          that shift is transform-only, so it doesn't reserve space and the link
          ends up printed over the last line. */}
      <div className="mt-[5.5rem] text-center">
        <a
          href="mailto:hello@testing123.dev"
          data-cursor="link"
          className="link-underline text-[clamp(0.95rem,1.15vw,1.15rem)]"
        >
          Contact us
        </a>
      </div>

      {/* Photo strip — a marquee, not a static row. Rendered twice so the loop
          can wrap seamlessly; the duplicate is hidden from assistive tech.
          Placeholders, as with the carousel cards. */}
      <div
        data-marquee
        className="mt-[9vh] overflow-x-clip motion-reduce:overflow-x-auto"
      >
        <ul
          data-marquee-track
          className="flex w-max items-center gap-[7vw] motion-reduce:gap-8"
        >
          {Array.from({ length: 10 }, (_, i) => (
            <li
              key={i}
              aria-hidden="true"
              className="h-[5.5rem] w-[7.5rem] shrink-0 border border-hairline bg-white"
            />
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
          <svg viewBox="0 0 24 24" className="size-4 fill-ink" aria-hidden="true">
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

      {/* Legal row, measured against the reference at 1919: links start at
          ~5vw and the copyright ends on the same margin, gaps run ~63px, and
          the type is ~15px — not the 12px this was. The links are ink; only the
          copyright is muted, which is the contrast the reference sets. */}
      <div className="mt-[9vh] flex flex-wrap items-center justify-between gap-x-16 gap-y-4 border-t border-hairline px-[5vw] py-10 text-[0.875rem]">
        <ul className="flex flex-wrap gap-x-16 gap-y-3">
          {LEGAL.map((item) => (
            <li key={item}>
              <a href="#contact" data-cursor="link" className="nav-link text-ink">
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
