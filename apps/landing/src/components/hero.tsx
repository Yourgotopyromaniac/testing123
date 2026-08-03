"use client";

import Image from "next/image";
import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/gsap";

const CLOUD = { src: "/hero/cloud.webp", width: 1096, height: 418 };

/**
 * Hero — spec §4.1, timings measured off docs/screen-recording.mp4 (0:00–0:05).
 *
 * Landscape: background haze / middle peak / front ridge are three registered
 * frames of the same 3200×1282 canvas, so each is simply a full-bleed
 * object-cover layer — no per-layer offsets. Drifting cloud sprites sit
 * between them for the idle ambient.
 *
 * Motion, in three independent passes so they never fight over a property:
 *   intro    — group autoAlpha + scale settle; copy rises in behind it
 *   idle     — per-layer scale/drift loops (inner layers only)
 *   parallax — group yPercent only, scrubbed
 *
 * Parallax note: in the reference the copy exits at a true 1× (no extra
 * translate, no fade — it stays solid black on the way out) while the ridge
 * tracks at ~0.63× of it. We get the 1× free from normal flow and buy the
 * lag by pushing the group *down* 37vh across the scroll. The consequence is
 * that the landscape trails below the section by 37vh at the end and shows
 * through the next panel, which is what the reference does at 0:05 — hence
 * the section clips X only.
 */
export function Hero() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const landscape = q("[data-landscape]");

      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        // --- intro (0:00–0:02): the landscape develops in behind set copy ---
        gsap.set(landscape, { autoAlpha: 0, scale: 1.08 });
        // `y: 0` matters. globals.css pre-hides the lines with translateY(108%),
        // but getComputedStyle resolves that to px, so GSAP reads it as a pixel
        // offset and the tween below animates yPercent against a leftover y.
        gsap.set(q("[data-line-inner]"), { yPercent: 108, y: 0 });
        gsap.set(q("[data-fade-in]"), { autoAlpha: 0 });

        const intro = gsap.timeline({ defaults: { ease: "power2.out" } });
        intro
          .to(landscape, { autoAlpha: 1, scale: 1, duration: 1.8 }, 0)
          .to(
            q("[data-headline] [data-line-inner]"),
            { yPercent: 0, duration: 1.1, stagger: 0.08, ease: "power3.out" },
            0.15,
          )
          .to(
            q("[data-lede] [data-line-inner]"),
            { yPercent: 0, duration: 0.9, stagger: 0.09 },
            0.55,
          )
          .to(q("[data-fade-in]"), { autoAlpha: 1, duration: 0.7 }, 1.05);

        // --- idle ambient: inner layers only, so the group stays free ---
        const drift = (sel: string, vars: gsap.TweenVars) =>
          gsap.to(q(sel), {
            ease: "sine.inOut",
            yoyo: true,
            repeat: -1,
            ...vars,
          });

        drift("[data-layer-front]", {
          scale: 1.035,
          transformOrigin: "50% 100%",
          duration: 10,
        });
        drift("[data-layer-mid]", {
          scale: 1.03,
          xPercent: -1.2,
          transformOrigin: "50% 100%",
          duration: 13,
        });
        drift("[data-layer-bg]", {
          scale: 1.02,
          transformOrigin: "50% 100%",
          duration: 16,
        });
        // Clouds carry the "alive" read, so they run noticeably quicker than
        // the peaks and never in lockstep — each gets its own period,
        // direction, swell and phase offset.
        drift("[data-cloud='a']", {
          xPercent: 21,
          y: -17,
          scale: 1.07,
          duration: 7.5,
        });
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

        // The scroll hint has done its job the moment you scroll — the
        // reference drops it almost immediately rather than carrying it down
        // the hero. Its own short scrub, not part of the parallax timeline.
        gsap.to(q("[data-scroll-hint]"), {
          autoAlpha: 0,
          ease: "none",
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: () => `+=${window.innerHeight * 0.12}`,
            scrub: true,
          },
        });

        // --- scroll parallax ---
        // Runs across the hero AND the panel below it: in the reference the
        // ridge is still filling the frame behind that panel's headline and
        // only clears as the stats panel arrives (0:05.6 vs 0:06.4). Ending at
        // the hero's own bottom dropped it a full panel early.
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: () => `+=${window.innerHeight * 2}`,
            scrub: true,
            invalidateOnRefresh: true,
          },
          defaults: { ease: "none", duration: 1 },
        });
        tl.to(landscape, { yPercent: 166 }, 0)
          // small differential on top of the group for depth
          .to(q("[data-layer-bg]"), { yPercent: 7 }, 0)
          .to(q("[data-layer-mid]"), { yPercent: 3 }, 0)
          .to(q("[data-cloud='b'],[data-cloud='c']"), { yPercent: -7 }, 0)
          // release before the stats panel, or the ridge sits over the cards
          // Starts at 0.5 — the point the stats section begins entering the
          // viewport — so the cloud base is already dissolving as it arrives
          // rather than being clipped by it.
          .to(q("[data-landscape-fade]"), { opacity: 0, duration: 0.45 }, 0.5);

        return () => {
          gsap.set([landscape, q("[data-line-inner]"), q("[data-fade-in]")], {
            clearProps: "all",
          });
        };
      });
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      id="top"
      data-panel
      // X only: the landscape is meant to trail past the section bottom.
      className="relative h-dvh overflow-x-clip"
    >
      {/* Separate element for the release fade: the intro and the parallax both
          drive [data-landscape], and a scrubbed opacity tween on the same node
          latches whatever value the intro happens to be mid-way through. */}
      <div
        data-landscape-fade
        className="pointer-events-none absolute inset-0 z-0"
      >
      <div
        data-landscape
        // The group trails well below the section on scroll, so its bottom edge
        // is exposed over the next panel — feather it rather than cut.
        className="absolute inset-0 origin-bottom [mask-image:linear-gradient(to_bottom,#000_90%,transparent_100%)]"
      >
        <div data-layer-bg className="absolute inset-0">
          <Image
            src="/hero/background.webp"
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover object-center"
          />
        </div>

        <Image
          data-cloud="a"
          {...CLOUD}
          alt=""
          priority
          className="absolute bottom-[26%] -left-[8vw] h-auto w-[58vw] max-w-none opacity-70"
        />

        <div data-layer-mid className="absolute inset-0 opacity-55">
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
            alt="Grayscale mountain ridge under haze"
            fill
            priority
            sizes="100vw"
            className="object-cover object-center"
          />
        </div>

        {/* Volumetric mist. The reference dissolves the whole lower-left of the
            ridge into white and keeps only the right-centre crest defined —
            without this the composite reads ~20 luma too dark and too literal. */}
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
      </div>

      {/* Copy — rides the page at a true 1×; no scroll tween of its own. */}
      <div className="relative z-30 h-full">
        <h1
          data-headline
          className="absolute top-[26.2%] left-[9.8vw] text-[clamp(3.25rem,11.3vw,14rem)] leading-[0.72] font-medium tracking-[-0.03em]"
        >
          {[
            { text: "Learn", indent: "0em" },
            { text: "to", indent: "0.40em" },
            { text: "test", indent: "0.86em" },
          ].map((line) => (
            <span
              key={line.text}
              className="block overflow-hidden pb-[0.06em] mb-[-0.06em]"
            >
              <span
                data-line-inner
                className="block"
                style={{ paddingLeft: line.indent }}
              >
                {line.text}
              </span>
            </span>
          ))}
        </h1>

        <div className="absolute top-[68.1%] left-[70vw] w-[min(17vw,16.5rem)] min-w-[13rem]">
          <p
            data-lede
            className="text-[clamp(0.95rem,1.52vw,1.6rem)] leading-[1.27] tracking-[-0.01em]"
          >
            {[
              "AI-guided test cases",
              "for the code you paste",
              "— predict first,",
              "reveal later.",
            ].map((line) => (
              <span
                key={line}
                className="block overflow-hidden pb-[0.12em] mb-[-0.12em]"
              >
                <span data-line-inner className="block">
                  {line}
                </span>
              </span>
            ))}
          </p>
          <a
            href="#how-it-works"
            data-cursor="link"
            data-fade-in
            className="link-underline mt-[1.4em] inline-block text-[clamp(0.8rem,0.95vw,1rem)]"
          >
            How it works
          </a>
        </div>

        <p
          data-fade-in
          data-scroll-hint
          className="absolute top-[88%] left-[5vw] text-[clamp(0.75rem,0.85vw,0.9rem)] tracking-[0.02em] text-ink-muted"
        >
          Scroll
        </p>
      </div>
    </section>
  );
}
