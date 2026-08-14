"use client";

import Image from "next/image";
import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap, Draggable } from "@/lib/gsap";
import { GhostHeadline } from "@/components/ghost-headline";

type Member = {
  name: string;
  role: string;
  src: string;
  /**
   * Profile to open. Omitted for the placeholder people, who fall back to the
   * contact anchor rather than pointing somewhere that does not exist.
   */
  href?: string;
};

const MEMBERS: Member[] = [
  {
    name: "Awoyemi Abiola",
    role: "Frontend Engineer",
    src: "/team/member-1.webp",
    href: "https://www.linkedin.com/in/abiola-awoyemi-a908b51aa/",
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
              href={m.href ?? "#contact"}
              {...(m.href
                ? { target: "_blank", rel: "noopener noreferrer" }
                : {})}
              data-cursor="linkedin"
              data-cursor-label="LinkedIn"
              className="group relative block aspect-[0.62] w-[24vw] min-w-[190px] shrink-0 overflow-hidden bg-concrete/45 motion-reduce:w-[calc(25%-1.2rem)] motion-reduce:min-w-0"
              onDragStart={(e) => e.preventDefault()}
            >
              {/* The small type and high placement are the mobile treatment,
                  where the card is barely wider than its own portrait. From md
                  up this returns to the reference proportions: type that scales
                  with the card's own vw width, sat lower in the frame. */}
              <span className="pointer-events-none absolute inset-x-0 top-[7%] z-10 px-3 text-center md:top-[13%] md:opacity-0 md:transition-opacity md:duration-300 md:group-hover:opacity-100 md:group-focus-visible:opacity-100">
                <span className="block text-[0.625rem] leading-tight text-ink-muted md:text-[clamp(0.8125rem,0.9vw,1.0625rem)]">
                  {m.role}
                </span>
                <span className="mt-0.5 block text-[0.8125rem] leading-tight text-ink md:mt-1 md:text-[clamp(0.95rem,1.15vw,1.5rem)]">
                  {m.name}
                </span>
              </span>
              {m.src && (
                <Image
                  src={m.src}
                  alt=""
                  width={880}
                  height={1022}
                  draggable={false}
                  data-portrait
                  sizes="(max-width: 768px) 50vw, 19vw"
                  className="absolute inset-x-0 bottom-0 h-[72%] w-full object-cover object-top"
                />
              )}
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
