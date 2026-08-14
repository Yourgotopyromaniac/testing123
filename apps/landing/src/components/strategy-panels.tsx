"use client";

import Image from "next/image";
import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/gsap";
import { GLYPH, GlyphLayer } from "@/components/glyphs";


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

const PANEL_VH = 110;

const DISPLAY_INK = "var(--ink)";
const NAV_IDLE = "rgb(43 43 43 / 0.45)";

// Transition window within each 1-unit scroll slot. The slide occupies the
// middle so a settled panel gets real dwell time on either side, like the
// reference.
const SLIDE_AT = 0.18;
const SLIDE_DUR = 0.64;

export function StrategyPanels() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);

      gsap.matchMedia().add(
        "(prefers-reduced-motion: no-preference) and (min-width: 768px)",
        () => {
        const poly = (i: number) => q(`[data-glyph-poly='${i}']`);
        const disc = q("[data-glyph-disc]");
        const semiT = q("[data-glyph-semi='t']");
        const semiB = q("[data-glyph-semi='b']");
        const pts = (points: string) => ({ points });

        // Deterministic baseline: slabs cast hidden until their scenes, the
        // two band actors racked back to the entry column.
        gsap.set(poly(0), { attr: pts(GLYPH.stackTop) });
        gsap.set(poly(1), { attr: pts(GLYPH.stackBot) });
        gsap.set([...poly(2), ...poly(3), ...disc, ...semiT, ...semiB], {
          autoAlpha: 0,
        });
        gsap.set(disc, { attr: GLYPH.discSquare });

        // The semicircle pair is driven by geometry, not transforms: a proxy
        // holds the shared radius, each half's chord line, and the lower
        // half's sweep angle, and every scrub tick rewrites both arc paths
        // from it. That keeps the rotation pivot exactly on the chord centre.
        // theta 0 = the lower half is the dome-down bottom of the circle;
        // theta -180 = it has swung to dome-up (the settled, stacked-hills
        // fund-of-funds mark); theta -360 = dome-down again for the rejoin.
        const semiState = { r: GLYPH.semiRadius, cT: 80, cB: 80, theta: 0 };
        const renderSemis = () => {
          const { r, cT, cB, theta } = semiState;
          const rad = (theta * Math.PI) / 180;
          const dx = r * Math.cos(rad);
          const dy = r * Math.sin(rad);
          semiT[0]?.setAttribute(
            "d",
            `M${80 - r},${cT} A${r},${r} 0 0 1 ${80 + r},${cT} Z`,
          );
          semiB[0]?.setAttribute(
            "d",
            `M${80 + dx},${cB + dy} A${r},${r} 0 0 1 ${80 - dx},${cB - dy} Z`,
          );
        };

        // — Animations 1–2: while the section scrolls into view, the stacked
        //   column steps apart and shears into the private-equity slabs.
        const entry = gsap.timeline({
          scrollTrigger: {
            trigger: root.current,
            start: "top bottom",
            end: "top top",
            scrub: true,
            invalidateOnRefresh: true,
          },
          defaults: { ease: "power1.inOut" },
        });
        entry
          .to(poly(0), { attr: pts(GLYPH.stepTop), duration: 0.45 }, 0)
          .to(poly(1), { attr: pts(GLYPH.stepBot), duration: 0.45 }, 0)
          .to(poly(0), { attr: pts(GLYPH.slabTop), duration: 0.45 }, 0.55)
          .to(poly(1), { attr: pts(GLYPH.slabBot), duration: 0.45 }, 0.55);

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
          const at = i - 1;
          const from = PANELS[i - 1];
          const to = PANELS[i];
          const incoming = [
            q(`[data-pane-back='${to.key}']`)[0],
            q(`[data-pane-front='${to.key}']`)[0],
          ];
          tl.fromTo(
            incoming,
            { yPercent: 100, y: 0 },
            { yPercent: 0, duration: SLIDE_DUR, ease: "power2.inOut" },
            at + SLIDE_AT,
          );
          const outgoing = [
            q(`[data-pane-back='${from.key}']`)[0],
            q(`[data-pane-front='${from.key}']`)[0],
          ];
          tl.fromTo(
            outgoing,
            { yPercent: 0, y: 0 },
            {
              yPercent: -18,
              duration: SLIDE_DUR,
              ease: "power2.inOut",
              immediateRender: false,
            },
            at + SLIDE_AT,
          );
          tl.fromTo(
            q(`[data-pane-front='${from.key}']`),
            { autoAlpha: 1 },
            { autoAlpha: 0, duration: 0.3, immediateRender: false },
            at + SLIDE_AT,
          );
          // The whole outgoing pane — field and silhouette — recedes into
          // dark grey, not just its background colour.
          tl.fromTo(
            q(`[data-pane-dim='${from.key}']`),
            { opacity: 0 },
            { opacity: 0.45, duration: SLIDE_DUR, immediateRender: false },
            at + SLIDE_AT,
          );
          // Incoming display type rides up ghosted, then inks in as the
          // panel settles.
          tl.fromTo(
            q(`[data-display='${to.key}']`),
            { autoAlpha: 0.12 },
            { autoAlpha: 1, duration: 0.3 },
            at + 0.68,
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
        });

        const morph = (
          i: number,
          points: string,
          position: number,
          duration: number,
          ease = "power1.inOut",
        ) => tl.to(poly(i), { attr: pts(points), duration, ease }, position);

        // — Transition 1 (Animations 3–7): slabs → rectangles → bar →
        //   square → 2×2 grid → chamfered blocks.
        morph(0, GLYPH.sepTop, 0.10, 0.16);
        morph(1, GLYPH.sepBot, 0.10, 0.16);
        morph(0, GLYPH.barLeft, 0.26, 0.14);
        morph(1, GLYPH.barRight, 0.26, 0.14);
        morph(0, GLYPH.square, 0.40, 0.12, "power1.out");
        morph(1, GLYPH.square, 0.40, 0.12, "power1.out");
        // the coincident square hands over to its four quadrants
        tl.set(poly(0), { attr: pts(GLYPH.quadTL) }, 0.53);
        tl.set(poly(1), { attr: pts(GLYPH.quadTR) }, 0.53);
        tl.set(poly(2), { attr: pts(GLYPH.quadBL), autoAlpha: 1 }, 0.53);
        tl.set(poly(3), { attr: pts(GLYPH.quadBR), autoAlpha: 1 }, 0.53);
        morph(0, GLYPH.gridTL, 0.55, 0.13);
        morph(1, GLYPH.gridTR, 0.55, 0.13);
        morph(2, GLYPH.gridBL, 0.55, 0.13);
        morph(3, GLYPH.gridBR, 0.55, 0.13);
        morph(0, GLYPH.blockTL, 0.70, 0.26, "power2.inOut");
        morph(1, GLYPH.blockTR, 0.70, 0.26, "power2.inOut");
        morph(2, GLYPH.blockBL, 0.70, 0.26, "power2.inOut");
        morph(3, GLYPH.blockBR, 0.70, 0.26, "power2.inOut");

        // — Transition 2 (Animations 8–11): blocks → staggered cluster →
        //   square → circle → split semicircles.
        morph(0, GLYPH.clusterTL, 1.10, 0.2);
        morph(1, GLYPH.clusterTR, 1.10, 0.2);
        morph(2, GLYPH.clusterBL, 1.10, 0.2);
        morph(3, GLYPH.clusterBR, 1.10, 0.2);
        morph(0, GLYPH.square, 1.32, 0.11);
        morph(1, GLYPH.square, 1.32, 0.11);
        morph(2, GLYPH.square, 1.32, 0.11);
        morph(3, GLYPH.square, 1.32, 0.11);
        // the merged square hands over to the disc actor
        tl.set([...poly(0), ...poly(1), ...poly(2), ...poly(3)], {
          autoAlpha: 0,
        }, 1.44);
        tl.set(disc, { attr: GLYPH.discSquare, autoAlpha: 1 }, 1.44);
        tl.to(
          disc,
          { attr: GLYPH.discCircle, duration: 0.11, ease: "power1.inOut" },
          1.46,
        );
        // the circle hands over to the two semicircles
        tl.set(disc, { autoAlpha: 0 }, 1.585);
        tl.set([...semiT, ...semiB], { autoAlpha: 1 }, 1.585);
        // split wide through the S pose: at the widest point the lower half
        // has swung a half-turn, so both domes face up together
        tl.to(
          semiState,
          {
            r: 24,
            cT: 67,
            cB: 117,
            theta: -180,
            duration: 0.17,
            ease: "power1.inOut",
            onUpdate: renderSemis,
          },
          1.6,
        );
        // then both grow into the settled fund-of-funds mark: two dome-up
        // hills, the lower peak meeting the upper chord
        tl.to(
          semiState,
          {
            r: 75,
            cT: 80,
            cB: 155,
            duration: 0.17,
            ease: "power2.inOut",
            onUpdate: renderSemis,
          },
          1.79,
        );

        // — Transition 3 (Animations 12–13): the halves wheel onward through
        //   another full turn while shrinking back into the circle, square
        //   off, split, and peak into the pentagons.
        tl.to(
          semiState,
          {
            r: GLYPH.semiRadius,
            cT: 80,
            cB: 80,
            theta: -360,
            duration: 0.22,
            ease: "power1.inOut",
            onUpdate: renderSemis,
          },
          2.06,
        );
        // the rejoined circle hands back to the disc actor
        tl.set([...semiT, ...semiB], { autoAlpha: 0 }, 2.29);
        tl.set(disc, { attr: GLYPH.discCircle, autoAlpha: 1 }, 2.29);
        tl.to(
          disc,
          { attr: GLYPH.discSquare, duration: 0.12, ease: "power1.inOut" },
          2.3,
        );
        // the square hands over to its two horizontal halves
        tl.set(disc, { autoAlpha: 0 }, 2.43);
        tl.set(poly(0), { attr: pts(GLYPH.halfTop), autoAlpha: 1 }, 2.43);
        tl.set(poly(1), { attr: pts(GLYPH.halfBot), autoAlpha: 1 }, 2.43);
        morph(0, GLYPH.splitTop, 2.46, 0.12);
        morph(1, GLYPH.splitBot, 2.46, 0.12);
        morph(0, GLYPH.pentTop, 2.6, 0.34, "power2.inOut");
        morph(1, GLYPH.pentBot, 2.6, 0.34, "power2.inOut");
      });
    },
    { scope: root },
  );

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
      <div
        data-pane-dim={p.key}
        className="absolute inset-0 bg-black opacity-0"
      />
    </div>
  );

  const paneFront = (p: Panel, i: number) => (
    <div
      key={p.key}
      data-pane-front={p.key}
      className="pointer-events-none absolute inset-0 z-30 overflow-hidden"
      style={{ transform: i === 0 ? undefined : "translateY(100%)" }}
    >
      <h2
        data-display={p.key}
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
      className="relative z-10 isolate h-[var(--zone-h)]"
      style={
        { "--zone-h": `${PANEL_VH * PANELS.length}vh` } as React.CSSProperties
      }
    >
      <div data-strategy-inner className="sticky top-0 h-dvh overflow-hidden">
        {PANELS.map(paneBack)}

        <GlyphLayer />

        {PANELS.map(paneFront)}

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
