"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/gsap";

/**
 * Stats — spec §4.3, reference 0:055–0:09.
 *
 * Sticky text block on the left; on the right two flush columns of very tall
 * cards ride upward, the right column faster, so cards from the two columns
 * pass each other. Both columns are driven by ONE ScrollTrigger — the spec
 * calls this out and it is right: two triggers resolve on separate ticks and
 * the columns visibly judder against each other.
 *
 * Geometry measured off the recording (÷1.25, the capture is at 125% zoom):
 * cards are 306 CSS px wide and the two columns sit flush at 865→1247→1630
 * device px, i.e. they share an edge rather than having a gutter.
 */

// All vh. Measured off frames 0:06.0 and 0:06.8 by tracking the red numerals
// themselves — note the naive "topmost red pixel" scan locks onto the 7px red
// cursor disc parked over the column and reports a bogus 1.34.
//
// Directly observed: ratio 1.176, right column starting 14.3vh low, card pitch
// 49.6vh. Those three imply a left travel of ~95vh if the columns finish level,
// and 95vh independently predicts the reference's end state (card 3 top at
// 57.2vh; measured 57) — so they corroborate rather than just fit.
//
// The spec's "1.5–1.7×" does not hold: at that ratio the right column has to
// start below the fold to land level, and in the reference both first cards
// are on screen at the section start.
const SPEED_RATIO = 1.176;
// Cards butt against each other — the measured 49.6vh is the card *pitch*, and
// in the reference that pitch is all card, with adjacent cards sharing an edge.
// Splitting it into height + gap put paper between them, which isn't there.
const CARD_H = 49.6;
const GAP = 0;
const LEFT_START = 53;
// 95 reproduces where the reference leaves the last card — which is partly
// below the fold, label clipped. Travelling further lands card 3 fully in view
// (left 40.2→89.8vh, right 34.8→84.4vh) so the run actually resolves, with the
// right column ending ~5.4vh ahead of the left.
const LEFT_TRAVEL = 112;
const RIGHT_START = 67.3;

const RIGHT_TRAVEL = LEFT_TRAVEL * SPEED_RATIO;

// The scrub finishes before the sticky wrapper releases, so the settled state —
// right column just ahead of the left — is actually held on screen instead of
// being replaced by the next panel on the same frame it lands.
const SCRUB_VH = 120;
const SECTION_VH = 280;

type Stat = { value: string; label: string };

// European number formatting (§4.3): +1.000 is one thousand.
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
    <article className="flex h-[var(--card-h)] flex-col justify-between border border-hairline bg-white p-[1.6rem] motion-reduce:h-auto motion-reduce:min-h-64">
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

      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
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
          // Red • accent at a third speed (~0.8× the left column, §4.3).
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
      // Under reduced motion the scrub never runs, so the pinned viewport would
      // clip five of the six cards. §7 wants a first-class static fallback:
      // unpin, unstack, let the cards sit in normal flow.
      // No bg-paper. The hero landscape is still dissolving as this section
      // climbs into view, and an opaque field here cut it off along a hard
      // horizontal line instead of letting the cloud base blend away. The body
      // is already the same paper, so nothing is lost by leaving it through.
      className="relative z-10 h-[var(--section-h)] motion-reduce:h-auto"
      style={
        {
          "--card-h": `${CARD_H}vh`,
          "--card-gap": `${GAP}vh`,
          "--section-h": `${SECTION_VH}vh`,
        } as React.CSSProperties
      }
    >
      <div className="sticky top-0 h-dvh overflow-hidden motion-reduce:static motion-reduce:h-auto motion-reduce:overflow-visible motion-reduce:py-28">
        <div className="grid h-full grid-cols-[15vw_30vw_1fr] items-center motion-reduce:h-auto motion-reduce:items-start">
          <div />

          {/* Sticky by virtue of the pinned wrapper — it simply never moves. */}
          <div className="max-w-[22rem] pr-8">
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

          <div className="relative h-full motion-reduce:h-auto">
            <div className="absolute inset-x-0 top-0 flex gap-0 motion-reduce:static">
              <div
                data-col="left"
                className="flex w-[20vw] flex-col gap-[var(--card-gap)] motion-reduce:gap-6"
              >
                {LEFT_STATS.map((s) => (
                  <StatCard key={s.label} {...s} />
                ))}
              </div>
              <div
                data-col="right"
                className="flex w-[20vw] flex-col gap-[var(--card-gap)] motion-reduce:gap-6"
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
