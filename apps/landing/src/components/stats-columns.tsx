"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/gsap";

const SPEED_RATIO = 1.176;
const CARD_H = 49.6;
const GAP = 0;
const LEFT_START = 53;
const LEFT_TRAVEL = 112;
const RIGHT_START = 67.3;

const RIGHT_TRAVEL = LEFT_TRAVEL * SPEED_RATIO;

const SCRUB_VH = 120;
const SECTION_VH = 280;

type Stat = { value: string; label: string };

const LEFT_STATS: Stat[] = [
  { value: "2026", label: "Founded" },
  { value: "+1.000", label: "Test cases generated" },
  { value: "0", label: "Lines shown before you predict" },
];

const RIGHT_STATS: Stat[] = [
  { value: "4", label: "Testing libraries covered" },
  { value: "+100", label: "Components pasted" },
  { value: "+60", label: "Concepts taught" },
];

function StatCard({ value, label }: Stat) {
  return (
    <article className="flex h-[var(--card-h)] flex-col justify-between border border-hairline bg-surface p-[1.6rem] motion-reduce:h-auto motion-reduce:min-h-64 max-md:h-auto max-md:min-h-[var(--card-min-h)] max-md:p-5">
      <span className="font-serif text-[clamp(1.75rem,4.2vw,5.5rem)] leading-[0.9] text-red">
        {value}
      </span>
      <span className="max-w-[16ch] text-[0.875rem] leading-snug text-ink">
        {label}
      </span>
    </article>
  );
}

export function StatsColumns() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const vh = () => window.innerHeight / 100;

      gsap.matchMedia().add(
        "(prefers-reduced-motion: no-preference) and (min-width: 768px)",
        () => {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: () => `+=${(window.innerHeight * SCRUB_VH) / 100}`,
            scrub: true,
            invalidateOnRefresh: true,
          },
          defaults: { ease: "none", duration: 1 },
        });

        tl.fromTo(
          q("[data-col='left']"),
          { y: () => LEFT_START * vh() },
          { y: () => (LEFT_START - LEFT_TRAVEL) * vh() },
          0,
        )
          .fromTo(
            q("[data-col='right']"),
            { y: () => RIGHT_START * vh() },
            { y: () => (RIGHT_START - RIGHT_TRAVEL) * vh() },
            0,
          )
          .fromTo(
            q("[data-stats-dot]"),
            { y: () => LEFT_START * vh() },
            { y: () => (LEFT_START - LEFT_TRAVEL * 0.8) * vh() },
            0,
          );
      });
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      data-panel
      id="stats"
      className="relative z-10 h-[var(--section-h)] motion-reduce:h-auto max-md:h-auto"
      style={
        {
          "--card-h": `${CARD_H}vh`,
          "--card-gap": `${GAP}vh`,
          "--section-h": `${SECTION_VH}vh`,
          "--card-min-h": "13rem",
          "--col-offset": `calc(var(--card-min-h) * ${(RIGHT_START - LEFT_START) / CARD_H})`,
        } as React.CSSProperties
      }
    >
      <div className="sticky top-0 h-dvh overflow-hidden motion-reduce:static motion-reduce:h-auto motion-reduce:overflow-visible motion-reduce:py-28 max-md:static max-md:h-auto max-md:overflow-visible max-md:py-20">
        <div className="grid h-full grid-cols-[15vw_30vw_1fr] items-center motion-reduce:h-auto motion-reduce:items-start max-md:h-auto max-md:grid-cols-1 max-md:items-start max-md:gap-10">
          <div className="max-md:hidden" />
          <div className="max-w-[22rem] pr-8 max-md:max-w-none max-md:px-6 max-md:pr-0">
            <p className="text-[clamp(0.95rem,1.15vw,1.15rem)] leading-[1.55]">
              Created in 2026, Testing123 turns any component you paste into the
              test cases you should write providing the reasoning behind each one,
              before a single line of test code is revealed.
            </p>
            <a
              href="#how-it-works"
              data-cursor="link"
              className="link-underline mt-7 inline-block text-[0.875rem]"
            >
              How the guidance works
            </a>
          </div>

          <div className="relative h-full motion-reduce:h-auto max-md:h-auto">
            <div className="absolute inset-x-0 top-0 flex gap-0 motion-reduce:static max-md:static">
              <div
                data-col="left"
                className="flex w-[20vw] flex-col gap-[var(--card-gap)] motion-reduce:gap-6 max-md:w-1/2"
              >
                {LEFT_STATS.map((s) => (
                  <StatCard key={s.label} {...s} />
                ))}
              </div>
              <div
                data-col="right"
                className="flex w-[20vw] flex-col gap-[var(--card-gap)] motion-reduce:mt-0 motion-reduce:gap-6 max-md:mt-[var(--col-offset)] max-md:w-1/2"
              >
                {RIGHT_STATS.map((s) => (
                  <StatCard key={s.label} {...s} />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
