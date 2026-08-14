"use client";

import Image from "next/image";
import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/gsap";
import {
  GLYPH_ACTORS,
  GLYPH_CHAINS,
  GlyphLayer,
} from "@/components/glyphs";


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
      { label: "Frameworks", value: "React, Vue*, Svelte*" },
      { label: "Paste limit", value: "15k characters" },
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
    body: "The same predicted cases work across the runners you already use. Same knowledge, different syntax.",
    silhouette: "/strategy/thistle.webp",
    band: "var(--concrete)",
    stats: [
      { label: "Runners", value: "Jest, Vitest" },
      { label: "DOM", value: "RTL" },
      { label: "E2E", value: "Playwright*, Cypress*" },
    ],
  },
];

const PANEL_VH = 110;

const DISPLAY_INK = "var(--ink)";
const NAV_IDLE_OPACITY = 0.45;
const SLIDE_AT = 0.18;
const SLIDE_DUR = 0.64;
const SWARM_SCALE = 0.35;

export function StrategyPanels() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);

      gsap.matchMedia().add(
        "(prefers-reduced-motion: no-preference)",
        () => {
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
          tl.fromTo(
            q(`[data-pane-dim='${from.key}']`),
            { opacity: 0 },
            { opacity: 0.45, duration: SLIDE_DUR, immediateRender: false },
            at + SLIDE_AT,
          );
          tl.fromTo(
            q(`[data-display='${to.key}']`),
            { autoAlpha: 0.12 },
            { autoAlpha: 1, duration: 0.3 },
            at + 0.68,
          );

          tl.to(
            q(`[data-nav-item='${from.key}']`),
            { opacity: NAV_IDLE_OPACITY, duration: 0.3 },
            at + 0.4,
          ).to(
            q(`[data-nav-item='${to.key}']`),
            { opacity: 1, duration: 0.3 },
            at + 0.4,
          );
          const chain = GLYPH_CHAINS[i - 1];
          const bounds = [0.14];
          for (let k = 1; k < chain.length; k++) {
            bounds.push(
              0.3 + ((k - 1) * 0.22) / Math.max(1, chain.length - 2),
            );
          }
          bounds.push(0.74);
          chain.forEach((frame, k) => {
            GLYPH_ACTORS.forEach((a) => {
              tl.to(
                q(`[data-glyph-actor='${a}']`),
                {
                  morphSVG: { shape: frame[a], shapeIndex: 0 },
                  duration: bounds[k + 1] - bounds[k],
                },
                at + bounds[k],
              );
            });
          });
          tl.to(
            q("[data-glyph-group]"),
            { scale: SWARM_SCALE, duration: 0.1, ease: "power1.out" },
            at + 0.14,
          );
          tl.to(
            q("[data-glyph-group]"),
            { scale: 1, duration: 0.24, ease: "power2.out" },
            at + 0.74,
          );
        });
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
        className="absolute top-[20%] left-[5vw] text-[clamp(2.4rem,13.5vw,4.5rem)] leading-[0.92] font-medium tracking-[-0.03em] md:top-[24%] md:left-[25.5vw] md:text-[clamp(2.5rem,10.4vw,13rem)]"
        style={{ color: DISPLAY_INK }}
      >
        <span className="block">{p.display[0]}</span>
        <span className="block">{p.display[1]}</span>
      </h2>

      <div className="pointer-events-auto absolute bottom-[7%] left-[5vw] max-w-[19ch] text-[0.75rem] leading-[1.5] md:bottom-[9%] md:left-[3vw] md:max-w-[22ch] md:text-[0.8125rem] md:leading-[1.55]">
        <p>{p.body}</p>
        <a
          href="#how-it-works"
          data-cursor="link"
          className="link-underline mt-4 inline-block"
        >
          Know more
        </a>
      </div>

      <dl className="absolute right-[5vw] bottom-[7%] w-[8.5rem] text-right text-[0.625rem] md:right-[3vw] md:bottom-[9%] md:w-[13rem] md:text-[0.75rem]">
        {p.stats.map((s) => (
          <div
            key={s.label}
            className="border-t border-hairline py-2 last:pb-0 md:py-3"
          >
            <dt className="tracking-[0.06em] text-ink uppercase">{s.label}</dt>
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
          className="absolute inset-x-0 top-[12%] z-40 flex flex-wrap justify-center gap-x-4 gap-y-1 px-[5vw] text-[0.6875rem] md:inset-x-auto md:left-[3vw] md:flex-col md:justify-start md:gap-2 md:px-0 md:text-[0.8125rem]"
        >
          {PANELS.map((p, i) => (
            <span
              key={p.key}
              data-nav-item={p.key}
              style={{
                color: "var(--ink)",
                opacity: i === 0 ? 1 : NAV_IDLE_OPACITY,
              }}
            >
              {p.nav}
            </span>
          ))}
        </nav>
      </div>
    </section>
  );
}
