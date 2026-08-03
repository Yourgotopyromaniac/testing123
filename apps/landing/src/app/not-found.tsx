"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/gsap";
import { Nav } from "@/components/nav";

const CLOUD = { src: "/hero/cloud.webp", width: 1096, height: 418 };

/**
 * 404 — the reference's own treatment: an oversized red serif "404" anchored to
 * the BOTTOM of the viewport and bleeding off it, widely tracked so the three
 * figures span nearly the full width, with the hero landscape and its drifting
 * clouds behind and a quiet "Page not found" sitting in the counter of the zero.
 *
 * The numerals use the display serif (PP Fragment), matching the stat numerals
 * — the only other place that face appears.
 *
 * The clouds carry the same idle drift as the hero: there is no scroll here, so
 * they are the only thing keeping the page alive.
 */
export default function NotFound() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);

      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        const drift = (sel: string, vars: gsap.TweenVars) =>
          gsap.to(q(sel), { ease: "sine.inOut", yoyo: true, repeat: -1, ...vars });

        drift("[data-cloud='a']", { xPercent: 21, y: -17, scale: 1.07, duration: 7.5 });
        drift("[data-cloud='b']", {
          xPercent: -17,
          y: 12,
          scale: 1.05,
          duration: 9,
          delay: 1.3,
        });
        drift("[data-cloud='c']", {
          xPercent: 15,
          y: -12,
          scale: 1.06,
          duration: 6.5,
          delay: 0.6,
        });
        drift("[data-layer-front]", {
          scale: 1.035,
          transformOrigin: "50% 100%",
          duration: 10,
        });
      });
    },
    { scope: root },
  );

  return (
    <>
    <Nav />
    <main
      ref={root}
      className="relative min-h-dvh overflow-hidden bg-paper"
    >
      {/* Landscape backdrop, same layers and mist as the hero. */}
      <div aria-hidden="true" className="absolute inset-0 z-0">
        <Image
          src="/hero/background.webp"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />

        <Image
          data-cloud="a"
          {...CLOUD}
          alt=""
          priority
          className="absolute bottom-[26%] -left-[8vw] h-auto w-[58vw] max-w-none opacity-70"
        />

        <div className="absolute inset-0 opacity-55">
          <Image
            src="/hero/peaks-middle.webp"
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover object-center"
          />
        </div>

        <div data-layer-front className="absolute inset-0 opacity-90">
          <Image
            src="/hero/peaks-front.webp"
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover object-center"
          />
        </div>

        <div className="absolute inset-0 bg-gradient-to-t from-paper via-paper/14 to-paper/28 [--tw-gradient-via-position:34%]" />

        <Image
          data-cloud="b"
          {...CLOUD}
          alt=""
          priority
          className="absolute -bottom-[10%] -left-[14vw] h-auto w-[86vw] max-w-none opacity-90"
        />
        <Image
          data-cloud="c"
          {...CLOUD}
          alt=""
          priority
          className="absolute -right-[10vw] bottom-[2%] h-auto w-[64vw] max-w-none opacity-75"
        />
      </div>

      {/* Numerals: bottom-anchored and bleeding off the edge, not centred.
          Sized so the tracked set spans ~96vw — this serif's figures are
          narrower than the reference face, so the tracking is doing real work
          rather than being decorative. */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-10 translate-y-[15%] text-center font-serif text-[min(35vw,68vh)] leading-[0.8] tracking-[0.14em] text-red select-none"
      >
        404
      </span>

      {/* Sits in the counter of the zero. */}
      <div className="absolute inset-x-0 top-[64%] z-20 text-center">
        <h1 className="text-[clamp(1.25rem,2vw,1.75rem)] font-medium">
          Page not found
        </h1>
        <Link
          href="/"
          data-cursor="link"
          className="link-underline mt-4 inline-block text-[clamp(0.875rem,1.15vw,1.05rem)]"
        >
          Back to home
        </Link>
      </div>
    </main>
    </>
  );
}
