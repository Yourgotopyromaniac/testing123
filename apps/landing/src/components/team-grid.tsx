"use client";

import Image from "next/image";
import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap, Draggable } from "@/lib/gsap";
import { GhostHeadline } from "@/components/ghost-headline";

/**
 * Team strip — spec §4.6, reference 0:29–0:32.
 *
 * Ghost-reveal headline, then a row of B/W portraits that slides up at ~1.2×
 * while the headline exits, so the two briefly overlap. The row is a draggable
 * carousel (Draggable + Inertia, §9) rather than a fixed grid — the reference
 * runs past the right edge and you pull it along.
 *
 * Each portrait is anchored to the BOTTOM of its card with headroom above,
 * which is where the role/name caption appears on hover; that empty upper band
 * is the design, not padding. Hover also switches the cursor to the red
 * LinkedIn disc (§4.2).
 */

// Placeholder copy — obvious to find and replace. The fifth has no portrait
// yet; it renders as an empty card in the house style, like the carousel tiles.
const MEMBERS = [
  {
    name: "Awoyemi Abiola",
    role: "Frontend Engineer",
    src: "/team/member-1.webp",
  },
  { name: "Mabiola Mawoyemi", role: "Design Lead", src: "/team/member-2.webp" },
  { name: "Morden Ted", role: "AI Engineer", src: "/team/member-3.webp" },
  { name: "Emmanuel", role: "CEO", src: "/team/member-4.webp" },
];

export function TeamGrid() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);

      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        const track = q("[data-team-row]")[0];
        const viewport = q("[data-team-viewport]")[0];
        if (!track || !viewport) return;

        // The row runs faster than the page so it catches up with the exiting
        // headline (§4.6). Scrubbed, so it mirrors on the way back up.
        // yPercent only — Draggable owns x, and the two compose.
        gsap.fromTo(
          track,
          { yPercent: 14 },
          {
            yPercent: -6,
            ease: "none",
            scrollTrigger: {
              trigger: root.current,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
              invalidateOnRefresh: true,
            },
          },
        );

        const bounds = () => ({
          minX: Math.min(0, viewport.clientWidth - track.scrollWidth),
          maxX: 0,
        });

        const drag = Draggable.create(track, {
          type: "x",
          inertia: true,
          // The custom cursor supplies the affordance; Draggable's own grab
          // cursors would fight it.
          cursor: "inherit",
          activeCursor: "inherit",
          allowNativeTouchScrolling: true,
          bounds: bounds(),
          edgeResistance: 0.9,
        })[0];

        const onResize = () => drag.applyBounds(bounds());
        window.addEventListener("resize", onResize);

        return () => {
          window.removeEventListener("resize", onResize);
          drag.kill();
        };
      });
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      data-panel
      id="team"
      className="relative z-10 overflow-x-clip py-[14vh]"
    >
      <GhostHeadline
        kicker="The team"
        text="We're a growing team of 4 (totally) unique individuals"
        className="mx-auto mb-[10vh] max-w-4xl px-6 text-center text-[clamp(2rem,3.98vw,5rem)] leading-[1.1] font-medium tracking-tight"
      />

      <div data-team-viewport className="overflow-x-clip">
        <div
          data-team-row
          data-cursor="drag"
          className="flex w-max gap-[0.5vw] px-[3vw] motion-reduce:w-full motion-reduce:flex-wrap motion-reduce:gap-6"
        >
          {MEMBERS.map((m) => (
            <a
              key={m.name}
              href="#contact"
              // Not "link" — that state is the plain small inflate and
              // deliberately suppresses the label, so LinkedIn never showed.
              data-cursor="linkedin"
              data-cursor-label="LinkedIn"
              // motion-reduce width is a quarter, not a half: these are 0.62
              // aspect, so half-width cards are ~770px across and five of them
              // wrapped made the static page taller than the animated one.
              className="group relative block aspect-[0.62] w-[24vw] min-w-[190px] shrink-0 overflow-hidden bg-concrete/45 motion-reduce:w-[calc(25%-1.2rem)] motion-reduce:min-w-0"
              // Let the drag win over the click when the pointer has moved.
              onDragStart={(e) => e.preventDefault()}
            >
              {/* Caption lives in the headroom above the portrait. */}
              <span className="pointer-events-none absolute inset-x-0 top-[13%] z-10 px-3 text-center opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
                <span className="block text-[0.8125rem] text-ink-muted">
                  {m.role}
                </span>
                <span className="mt-1 block text-[clamp(0.95rem,1.15vw,1.15rem)] text-ink">
                  {m.name}
                </span>
              </span>

              {/* Anchored to the bottom; sources are pre-normalised to one ratio
                  so every card crops identically. */}
              {m.src && (
                <Image
                  src={m.src}
                  alt=""
                  width={880}
                  height={1022}
                  draggable={false}
                  sizes="(max-width: 768px) 50vw, 19vw"
                  className="absolute inset-x-0 bottom-0 h-[72%] w-full object-cover object-top grayscale"
                />
              )}
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
