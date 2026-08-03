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
const RECEDING_FIELD = "#9a9a98";

export function StrategyPanels() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);

      gsap.matchMedia().add(
        "(prefers-reduced-motion: no-preference) and (min-width: 768px)",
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
            { yPercent: 0, duration: 0.9, ease: "power2.inOut" },
            at + 0.05,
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
              duration: 0.9,
              ease: "power2.inOut",
              immediateRender: false,
            },
            at + 0.05,
          );
          tl.fromTo(
            q(`[data-pane-front='${from.key}']`),
            { autoAlpha: 1 },
            { autoAlpha: 0, duration: 0.5, immediateRender: false },
            at + 0.15,
          );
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
          const chain = GLYPH_CHAINS[i - 1];
          const step = 1 / chain.length;
          chain.forEach((frame, k) => {
            GLYPH_ACTORS.forEach((a) => {
              tl.to(
                q(`[data-glyph-actor='${a}']`),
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

  const paneFront = (p: Panel, i: number) => (
    <div
      key={p.key}
      data-pane-front={p.key}
      className="pointer-events-none absolute inset-0 z-30 overflow-hidden"
      style={{ transform: i === 0 ? undefined : "translateY(100%)" }}
    >
      <h2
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
