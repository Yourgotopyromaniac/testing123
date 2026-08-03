"use client";

import Image from "next/image";
import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/gsap";
import {
  GLYPH_ACTORS,
  GLYPH_CHAINS,
  GLYPH_POSE,
  GlyphLayer,
} from "@/components/glyphs";

/**
 * Strategy panels — spec §4.4, reference 0:105–0:215.
 *
 * Four sub-sections share one pinned viewport, driven by ONE scrubbed timeline
 * so every hand-off lands on the same boundary.
 *
 * SLIDING GLASS. Each panel is a full pane — its own background, silhouette,
 * display text, body copy and stat stack — and the incoming pane slides up over
 * the outgoing one. Mid-transition you therefore read two different panels at
 * once, split by the pane's edge: the reference frames show Direct Lending's
 * copy and "AUMS €2.3bn+" above the line with Fund of Funds' copy and "AUMS
 * €600m" below it, each against its own silhouette. Treating that edge as a
 * mere background band — which is what this did before — loses the effect
 * entirely, because the content stays put while only a colour moves.
 *
 * Each pane is split in two halves that translate together, one either side of
 * the glyph layer: back (band + silhouette) under it at z 10, front (text,
 * copy, stats) over it at z 30. The glyph is the one thing that does NOT slide
 * — it stays centred and morphs — and the split is what keeps the display
 * text's `mix-blend-mode: darken` knocking over the red rather than covering it.
 */

type Panel = {
  key: string;
  nav: string;
  display: [string, string];
  body: string;
  silhouette: string;
  band: string;
  stats: { label: string; value: string }[];
};

const PANELS: Panel[] = [
  {
    key: "paste",
    nav: "Paste Anything",
    display: ["Paste", "Anything"],
    body: "Drop in a component, a hook, or a plain function. Testing123 reads the shape of the code and works out what its behaviour actually is.",
    silhouette: "/strategy/dried-flower.webp",
    band: "var(--concrete)",
    stats: [
      { label: "Languages", value: "TS / JS" },
      { label: "Frameworks", value: "React, Vue, Svelte" },
      { label: "Paste limit", value: "None" },
    ],
  },
  {
    key: "predict",
    nav: "Predict First",
    display: ["Predict", "First"],
    body: "Before a single assertion is revealed, you commit to what you think should be tested. The gap between your and ours is the lesson.",
    silhouette: "/strategy/dandelion.webp",
    band: "var(--concrete)",
    stats: [
      { label: "Cases per component", value: "6 – 20" },
      { label: "Reveal", value: "On your call" },
      { label: "Scoring", value: "Per case" },
    ],
  },
  {
    key: "reveal",
    nav: "Reveal On Demand",
    display: ["Reveal", "On Demand"],
    body: "Each case comes with the reasoning behind it. Code last, never first.",
    silhouette: "/strategy/seed-head.webp",
    band: "var(--concrete)",
    stats: [
      { label: "Explanations", value: "Every case" },
      { label: "Concepts taught", value: "+60" },
      { label: "Code shown", value: "Last" },
    ],
  },
  {
    key: "switch",
    nav: "Switch Libraries",
    display: ["Switch", "Libraries"],
    body: "The same predicted cases work for whichever framework you use. Same knowledge, different syntax.",
    silhouette: "/strategy/thistle.webp",
    band: "var(--concrete)",
    stats: [
      { label: "Runners", value: "Jest, Vitest" },
      { label: "DOM", value: "RTL" },
      { label: "E2E", value: "Playwright" },
    ],
  },
];

/** Scroll length per panel, in vh, on top of the pinned viewport. */
const PANEL_VH = 110;

// Translucent ink rather than a fixed grey. The bands alternate between
// --concrete (#CBCBC9) and --concrete-deep (#9A9A98), and --ink-muted (#9C9C9A)
// is all but identical to the darker one — the display text and the inactive
// sidebar items disappeared completely on panels 2 and 4. Ink at low alpha is
// darker than whatever band is behind it, so it reads on both.
// Full ink. It was a 42% wash because --ink-muted vanished against the darker
// alternating band — but the reference has no darker band, so the workaround
// was solving a problem that only existed here. Over the red the darken blend
// takes it near-black, which is the reference’s signature overlap.
// Literal rgb, not var(): GSAP tweens NAV_IDLE and needs a resolvable value.
const DISPLAY_INK = "var(--ink)";
const NAV_IDLE = "rgb(43 43 43 / 0.45)";
/** The outgoing pane dims as it recedes — that, not differing panel colours,
 *  is what produces the two-tone split mid-transition (measured #979797 above
 *  the seam against #c1c1c1 below). */
const RECEDING_FIELD = "#9a9a98";

export function StrategyPanels() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);

      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: () =>
              `+=${(window.innerHeight * PANEL_VH * (PANELS.length - 1)) / 100}`,
            scrub: true,
            invalidateOnRefresh: true,
          },
          defaults: { ease: "none" },
        });

        PANELS.forEach((_, i) => {
          if (i === 0) return;
          const at = i - 1; // one unit of timeline per boundary
          const from = PANELS[i - 1];
          const to = PANELS[i];

          // The pane slides. Both halves move as one so the composition stays
          // registered across the glyph layer sandwiched between them.
          const incoming = [
            q(`[data-pane-back='${to.key}']`)[0],
            q(`[data-pane-front='${to.key}']`)[0],
          ];
          // `y: 0` matters. The pane's resting offset is an inline
          // translateY(100%) so the server-rendered markup starts off-screen,
          // but getComputedStyle resolves that to px — GSAP reads it as a pixel
          // y and composes yPercent on top, so the pane started at 200% and
          // landed at 100% instead of 0. Same trap as the hero's line reveal.
          tl.fromTo(
            incoming,
            { yPercent: 100, y: 0 },
            { yPercent: 0, duration: 0.9, ease: "power2.inOut" },
            at + 0.05,
          );

          // The outgoing pane drifts up a little as it is covered — two speeds
          // across the seam is what sells it as glass rather than a wipe (§4.4
          // "sections parallaxing into one another").
          const outgoing = [
            q(`[data-pane-back='${from.key}']`)[0],
            q(`[data-pane-front='${from.key}']`)[0],
          ];
          tl.fromTo(
            outgoing,
            { yPercent: 0, y: 0 },
            {
              yPercent: -18,
              duration: 0.9,
              ease: "power2.inOut",
              // Without this the `from` renders at build time and drags every
              // pane to 0, cancelling the off-screen start that its own
              // incoming tween just set. A pane is outgoing at one boundary and
              // incoming at the previous one, so the two fight.
              immediateRender: false,
            },
            at + 0.05,
          );

          // The outgoing FRONT also fades. Its back is hidden by the incoming
          // pane's opaque field, but the front carries only text over a
          // transparent box — left alone, every panel's headline and copy stays
          // stacked on top of the next one's.
          tl.fromTo(
            q(`[data-pane-front='${from.key}']`),
            { autoAlpha: 1 },
            { autoAlpha: 0, duration: 0.5, immediateRender: false },
            at + 0.15,
          );

          // ...and its FIELD dims. Every panel rests on the same grey, so this
          // is what makes the seam visible mid-transition: darker above, lighter
          // below. Previously the panels alternated light/dark to fake it, which
          // left each one sitting on a different colour at rest.
          tl.fromTo(
            q(`[data-pane-back='${from.key}']`),
            { backgroundColor: "var(--concrete)" },
            {
              backgroundColor: RECEDING_FIELD,
              duration: 0.9,
              immediateRender: false,
            },
            at + 0.05,
          );

          tl.to(
            q(`[data-nav-item='${from.key}']`),
            { color: NAV_IDLE, duration: 0.3 },
            at + 0.4,
          ).to(
            q(`[data-nav-item='${to.key}']`),
            { color: "var(--ink)", duration: 0.3 },
            at + 0.4,
          );

          // Glyph: step through the chain rather than morphing straight across.
          const chain = GLYPH_CHAINS[i - 1];
          const step = 1 / chain.length;
          chain.forEach((frame, k) => {
            GLYPH_ACTORS.forEach((a) => {
              tl.to(
                q(`[data-glyph-actor='${a}']`),
                // shapeIndex 0: the paths are pre-aligned by winding and start
                // position, so letting MorphSVG re-guess only reintroduces twist.
                {
                  morphSVG: { shape: frame[a], shapeIndex: 0 },
                  duration: step,
                },
                at + k * step,
              );
            });
          });

          const pose = GLYPH_POSE[i];
          tl.to(
            q("[data-glyph-group]"),
            { rotation: pose.rotate, scale: pose.scale, duration: 1 },
            at,
          );
        });
      });
    },
    { scope: root },
  );

  /** Everything that sits UNDER the glyph: the pane's field and its silhouette. */
  const paneBack = (p: Panel, i: number) => (
    <div
      key={p.key}
      data-pane-back={p.key}
      className="absolute inset-0 z-10 overflow-hidden"
      style={{
        backgroundColor: p.band,
        transform: i === 0 ? undefined : "translateY(100%)",
      }}
    >
      <Image
        data-silhouette={p.key}
        src={p.silhouette}
        alt=""
        fill
        sizes="100vw"
        className="object-contain object-center"
      />
    </div>
  );

  /** Everything that sits OVER the glyph, so darken still knocks through it. */
  const paneFront = (p: Panel, i: number) => (
    <div
      key={p.key}
      data-pane-front={p.key}
      className="pointer-events-none absolute inset-0 z-30 overflow-hidden"
      style={{ transform: i === 0 ? undefined : "translateY(100%)" }}
    >
      <h2
        // Flush left at 25.5vw, both lines, and BOLD. Measured across three
        // reference panels: line 2 sits at x489 every time while line 1 only
        // appears to move because those frames catch the receding panel. There
        // is no staircase here — that belongs to the hero, not these panels.
        // Cap height measures ~144px on a 1919 frame, i.e. ~10.4vw. Weight
        // stays Medium — the extra size is what reads as heavier; Bold at this
        // scale is far too much.
        className="absolute top-[24%] left-[25.5vw] text-[clamp(2.5rem,10.4vw,13rem)] leading-[0.92] font-medium tracking-[-0.03em] mix-blend-darken"
        style={{ color: DISPLAY_INK }}
      >
        <span className="block">{p.display[0]}</span>
        <span className="block">{p.display[1]}</span>
      </h2>

      <div className="pointer-events-auto absolute bottom-[9%] left-[3vw] max-w-[22ch] text-[0.8125rem] leading-[1.55]">
        <p>{p.body}</p>
        <a
          href="#how-it-works"
          data-cursor="link"
          className="link-underline mt-4 inline-block"
        >
          Know more
        </a>
      </div>

      <dl className="absolute right-[3vw] bottom-[9%] w-[13rem] text-right text-[0.75rem]">
        {p.stats.map((s) => (
          <div key={s.label} className="border-t border-hairline py-3 last:pb-0">
            <dt className="tracking-[0.06em] text-ink uppercase">
              {s.label}
            </dt>
            <dd className="mt-1">{s.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );

  return (
    <section
      ref={root}
      data-panel
      data-strategy
      data-nav-hidden
      data-cursor="view"
      id="strategies"
      // isolate keeps the darken blending inside this section instead of
      // reaching through to whatever panel happens to be painted behind it.
      className="relative z-10 isolate h-[var(--zone-h)]"
      style={
        { "--zone-h": `${PANEL_VH * PANELS.length}vh` } as React.CSSProperties
      }
    >
      <div data-strategy-inner className="sticky top-0 h-dvh overflow-hidden">
        {PANELS.map(paneBack)}

        <GlyphLayer />

        {PANELS.map(paneFront)}

        {/* Sidebar is the one fixed element — it never slides, only its active
            item changes, exactly as in the reference. */}
        <nav
          aria-label="Strategies"
          className="absolute top-[12%] left-[3vw] z-40 flex flex-col gap-2 text-[0.8125rem]"
        >
          {PANELS.map((p, i) => (
            <span
              key={p.key}
              data-nav-item={p.key}
              style={{ color: i === 0 ? "var(--ink)" : NAV_IDLE }}
            >
              {p.nav}
            </span>
          ))}
        </nav>
      </div>
    </section>
  );
}
