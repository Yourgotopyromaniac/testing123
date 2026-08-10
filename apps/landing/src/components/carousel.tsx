"use client";

import Image from "next/image";
import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/gsap";
import { GhostHeadline } from "@/components/ghost-headline";
import { LIBRARIES as CARDS } from "@/lib/libraries";

const RADIUS = "46vw";
const SPACING = 21.5;
const SWEEP = 90;
const ZONE_H = "112dvh";
const CROWN = "47%";
const CAPTION_TOP = "62%";
const COPY_TOP = "83%";

const DOTS = [
  { x: 46.8, y: 58.4, label: "London" },
  { x: 50.2, y: 62.7, label: "Frankfurt" },
  { x: 45.8, y: 74.0, label: "Madrid" },
];

function tilt(i: number) {
  const s = Math.sin(i * 12.9898) * 43758.5453;
  return ((s - Math.floor(s)) * 16 - 8).toFixed(2);
}

export function Carousel() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);

      gsap.matchMedia().add(
        "(prefers-reduced-motion: no-preference) and (min-width: 768px)",
        () => {
        gsap.fromTo(
          q("[data-wheel]"),
          { rotate: SWEEP / 2 },
          {
            rotate: -SWEEP / 2,
            ease: "none",
            scrollTrigger: {
              trigger: q("[data-wheel-zone]")[0],
              start: "top bottom",
              end: "bottom center",
              scrub: true,
              invalidateOnRefresh: true,
            },
          },
        );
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

      <div
        data-wheel-zone
        data-cursor="drag"
        className="relative overflow-x-clip motion-reduce:h-auto motion-reduce:py-24"
        style={{ height: ZONE_H }}
      >
        <div
          data-carousel-headline
          className="absolute inset-x-0 top-[11%] z-20 px-6"
        >
          <GhostHeadline
            kicker="Our stack"
            text="Know what to test before you see a line of code"
            accent="what to test"
            className="mx-auto max-w-4xl text-center text-[clamp(2rem,3.98vw,5rem)] leading-[1.1] font-medium tracking-tight"
          />
        </div>
        <div
          data-wheel-mask
          className="absolute inset-0 [mask-repeat:no-repeat] [mask-size:100%_100%] [mask-image:radial-gradient(62%_125%_at_50%_42%,#000_38%,rgba(0,0,0,0.5)_70%,transparent_97%)]"
        >
          <div
            data-wheel
            className="absolute left-1/2 h-0 w-0"
            style={{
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
                  marginLeft: "calc(var(--card-w) / -2)",
                  marginTop: "calc(var(--card-w) * 1.08 / -2)",
                  transform: `rotate(${(i - (CARDS.length - 1) / 2) * SPACING}deg) translateY(-${RADIUS}) rotate(${tilt(i)}deg)`,
                  transformOrigin: "50% 50%",
                }}
              >
                <div className="grid aspect-[1/1.08] w-full place-items-center border border-hairline bg-surface px-[8%]">
                  <span className="text-center text-[clamp(0.7rem,1.05vw,1.1rem)] leading-[1.15] uppercase font-medium text-red">
                    {label}
                  </span>
                </div>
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
        <p
          data-map-copy
          className="absolute inset-x-0 z-20 mx-auto max-w-[36ch] px-6 text-center text-[clamp(1rem,1.37vw,1.5rem)] leading-[1.5]"
          style={{ top: COPY_TOP }}
        >
          Switch syntax across multiple testing frameworks.
        </p>
      </div>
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
