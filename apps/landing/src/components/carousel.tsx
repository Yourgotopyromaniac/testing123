"use client";

import Image from "next/image";
import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/gsap";
import { GhostHeadline } from "@/components/ghost-headline";

/**
 * Arc carousel → map handoff — spec §4.5, reference 0:215–0:29.
 *
 * NOT pinned. The reference lets the whole zone scroll normally and ties the
 * wheel's rotation to scroll position alone; pinning it holds the arc in place
 * and turns the hand-off into a slideshow instead of something you scroll past.
 * The map simply follows in normal flow, so it rises into view underneath the
 * departing cards on its own — which is what the reference frames show.
 *
 * ONE parent rotates (§4.5 acceptance: no per-card tweens per frame) — each
 * card's angle and seeded tilt are baked into a static transform at mount.
 * Cards ride with the wheel rather than counter-rotating; that tilt-along-the-
 * arc is the reference's look, and "captions never upside-down" applies to the
 * caption, which is a single element below the crown and so can't invert.
 *
 * Card imagery is a placeholder — the reference's location polaroids weren't
 * among the lifted assets, so these are empty blocks in the house style.
 */

// Seven, not eleven. At the reference's spacing a longer list only pushes cards
// off-arc, and packing more in to fill the circle is what made ours read as a
// polygon rather than a wheel.
const CARDS = [
  "Jest",
  "Vitest",
  "Testing Library",
  "Playwright",
  "Cypress",
  "Storybook",
  "MSW",
];

// Solved from the frame at 0:25.5 rather than taken from the spec. Crown card
// against the far-left card gives a 44° separation over a 611px chord — radius
// ~877px on a 1920 viewport, i.e. 0.46 × vw. §4.5's "~0.9 × vw" is double that,
// and at 90vw the visible slice flattens into a straight row.
const RADIUS = "46vw";
// Consecutive card centres in that frame sit 21.5° apart. Cards are 13.1° wide
// at this radius, so that leaves an 8.4° gap; at 16° the gap collapses to 2.9°
// and neighbouring cards very nearly touch.
const SPACING = 21.5;
/** Total rotation across the zone's passage. */
const SWEEP = 90;

// Vertical rhythm, measured off the single reference frame that holds the
// headline, the arc and the body copy at once. Ours needed three screenshots
// for the same three things because each was its own full-height block; here
// they share one zone, with the copy sitting INSIDE the circle flanked by the
// descending cards, which is what makes the reference read as compact.
//
// Expressed against the ZONE rather than the viewport, and the zone runs a
// little past one screen: packing all three into exactly 100vh left the
// headline sitting right on top of the cards.
const ZONE_H = "112dvh";
// Pushed down from 42/57/78. The headline above grew when its size cap went
// from 3.5rem to 5rem with the real fonts, and the arc was still positioned for
// the old one — the crown card top had crept above the headline s last line.
const CROWN = "47%"; // crown card centre
const CAPTION_TOP = "62%";
const COPY_TOP = "83%";

// Positions read off the rasterised map, as a percentage of the image box.
const DOTS = [
  { x: 46.8, y: 58.4, label: "London" },
  { x: 50.2, y: 62.7, label: "Frankfurt" },
  { x: 45.8, y: 74.0, label: "Madrid" },
];

/** Deterministic ±8° tilt (§4.5) — seeded so SSR and client agree. */
function tilt(i: number) {
  const s = Math.sin(i * 12.9898) * 43758.5453;
  return ((s - Math.floor(s)) * 16 - 8).toFixed(2);
}

export function Carousel() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);

      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        // Rotation is a pure function of scroll across the wheel zone's whole
        // passage through the viewport — no pin, no timeline of its own.
        gsap.fromTo(
          q("[data-wheel]"),
          { rotate: SWEEP / 2 },
          {
            rotate: -SWEEP / 2,
            ease: "none",
            scrollTrigger: {
              trigger: q("[data-wheel-zone]")[0],
              start: "top bottom",
              // Ends with the zone's bottom at mid-viewport rather than fully
              // past it: 90° over 150vh instead of 72° over 200vh, which is
              // ~1.7× the previous rate. The wheel was turning too slowly to
              // feel connected to the scroll.
              end: "bottom center",
              scrub: true,
              invalidateOnRefresh: true,
            },
          },
        );

        // Captions take turns as the wheel turns. In and out are pulled back by
        // the same amount so consecutive labels overlap rather than leaving a
        // gap with no caption between every pair.
        const capTl = gsap.timeline({
          scrollTrigger: {
            trigger: q("[data-wheel-zone]")[0],
            start: "top bottom",
            end: "bottom center",
            scrub: true,
          },
          defaults: { ease: "none" },
        });
        const slice = 1 / CARDS.length;
        // Short. A scrubbed crossfade always puts both labels at ~50% at its
        // midpoint, so the longer it runs the longer you sit looking at two
        // captions printed over each other; 0.16 makes it read as a swap.
        const fade = slice * 0.16;
        CARDS.forEach((_, i) => {
          capTl
            .fromTo(
              q(`[data-caption='${i}']`),
              { autoAlpha: 0 },
              { autoAlpha: 1, duration: fade },
              Math.max(0, i * slice - fade / 2),
            )
            .to(
              q(`[data-caption='${i}']`),
              { autoAlpha: 0, duration: fade },
              (i + 1) * slice - fade / 2,
            );
        });

        // The dots pop rather than scrub — back.out doesn't read as an ease
        // when you drag it frame by frame. Reversed on the way back up so the
        // section still mirrors.
        gsap.from(q("[data-dot]"), {
          scale: 0,
          ease: "back.out(2.2)",
          duration: 0.5,
          stagger: 0.08,
          scrollTrigger: {
            trigger: q("[data-map]")[0],
            start: "top 75%",
            toggleActions: "play none none reverse",
          },
        });

        gsap.from(q("[data-map-copy]"), {
          autoAlpha: 0,
          y: 28,
          duration: 0.7,
          ease: "power2.out",
          scrollTrigger: {
            trigger: q("[data-map-copy]")[0],
            start: "top 85%",
            toggleActions: "play none none reverse",
          },
        });
      });
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      data-panel
      data-carousel
      id="stack"
      className="relative z-10"
      style={{ "--card-w": "max(10vw, 96px)" } as React.CSSProperties}
    >
      {/* One viewport holding headline, arc and copy — the reference's whole
          composition. `overflow-x-clip` (not hidden) so the arc can spill past
          the bottom into the map zone the way it does in the reference, without
          the cards being able to push the page sideways. */}
      <div
        data-wheel-zone
        data-cursor="drag"
        className="relative overflow-x-clip motion-reduce:h-auto motion-reduce:py-24"
        style={{ height: ZONE_H }}
      >
        <div
          data-carousel-headline
          // 11%: the fixed nav is 80px, and at 7% of this zone the kicker sat
          // under it. Measured against the bar, not guessed.
          className="absolute inset-x-0 top-[11%] z-20 px-6"
        >
          <GhostHeadline
            kicker="Our stack"
            text="Know what to test before you see a line of code"
            accent="what to test"
            className="mx-auto max-w-4xl text-center text-[clamp(2rem,3.98vw,5rem)] leading-[1.1] font-medium tracking-tight"
          />
        </div>
        {/* Vignette. The reference softens the arc exactly where cards enter and
            leave the frame, so they dissolve instead of sliding off an edge.
            It lives on a fixed wrapper, not on the wheel, so the wheel turns
            *behind* a stationary mask rather than carrying it round. Centred on
            the crown and wide, so it falls off toward both bottom corners —
            which also makes the arc's spill past the zone read as intentional. */}
        <div
          data-wheel-mask
          className="absolute inset-0 [mask-repeat:no-repeat] [mask-size:100%_100%] [mask-image:radial-gradient(62%_125%_at_50%_42%,#000_38%,rgba(0,0,0,0.5)_70%,transparent_97%)]"
        >
        <div
          data-wheel
          className="absolute left-1/2 h-0 w-0"
          style={{
            // Centre = crown + radius. With a 46vw radius the circle's widest
            // point sits below the fold, so only the top arc is on screen and
            // the cards curve away steeply at the edges — the wheel read.
            top: `calc(${CROWN} + ${RADIUS})`,
            transform: `rotate(${SWEEP / 2}deg)`,
          }}
        >
          {CARDS.map((label, i) => (
            <div
              key={label}
              data-card
              className="absolute w-[var(--card-w)]"
              style={{
                // Negative margins put the card's CENTRE on the wheel origin,
                // so rotate → translate → tilt composes about the right point.
                marginLeft: "calc(var(--card-w) / -2)",
                marginTop: "calc(var(--card-w) * 1.08 / -2)",
                transform: `rotate(${(i - (CARDS.length - 1) / 2) * SPACING}deg) translateY(-${RADIUS}) rotate(${tilt(i)}deg)`,
                transformOrigin: "50% 50%",
              }}
            >
              {/* Near-square, matching the reference's 200×215 polaroids. */}
              <div className="aspect-[1/1.08] w-full border border-hairline bg-white" />
              {/* Only surfaces in the reduced-motion grid, where there is no
                  cresting card for the caption below to refer to. */}
              <span
                data-card-label
                className="mt-2 block text-[0.75rem] text-ink-muted"
              >
                {label}
              </span>
            </div>
          ))}
        </div>
        </div>

        {/* Caption sits just under the crown card, the way the reference tucks
            "Noruega" beneath the cresting polaroid. Measured at 1.59vw — it was
            set at 0.875rem, less than half that, which is why it read as a
            footnote rather than as part of the composition. */}
        <div
          data-wheel-caption
          className="absolute inset-x-0 z-20 text-center text-[clamp(1.05rem,1.59vw,1.75rem)] text-ink/70"
          style={{ top: CAPTION_TOP }}
        >
          {CARDS.map((label, i) => (
            <span
              key={label}
              data-caption={i}
              className="absolute inset-x-0"
              style={{ opacity: 0 }}
            >
              {label}
            </span>
          ))}
        </div>
        {/* Body copy sits inside the circle, flanked by the descending cards
            — in the reference it is part of the same frame, not a block after
            it. Measured at 1.37vw; it was at 1.15vw. */}
        <p
          data-map-copy
          className="absolute inset-x-0 z-20 mx-auto max-w-[36ch] px-6 text-center text-[clamp(1rem,1.37vw,1.5rem)] leading-[1.5]"
          style={{ top: COPY_TOP }}
        >
          Switch syntax across multiple testing frameworks.
        </p>
      </div>

      {/* Map zone — follows in flow, so it rises under the departing cards. */}
      <div className="relative pb-[14vh]">
        <div data-map className="relative mx-auto w-full max-w-[1100px] px-6">
          <Image
            src="/map/europe.webp"
            alt="Map of Europe"
            width={2000}
            height={933}
            className="h-auto w-full"
          />
          {DOTS.map((d) => (
            <span
              key={d.label}
              data-dot
              title={d.label}
              className="absolute block h-[9px] w-[9px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-red"
              style={{ left: `${d.x}%`, top: `${d.y}%` }}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
