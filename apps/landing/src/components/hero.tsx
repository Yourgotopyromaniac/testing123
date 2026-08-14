"use client";

import Image from "next/image";
import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/gsap";

const CLOUD = { src: "/hero/cloud.webp", width: 1096, height: 418 };

export function Hero() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const landscape = q("[data-landscape]");

      const mm = gsap.matchMedia();

      const drift = (sel: string, vars: gsap.TweenVars) =>
        gsap.to(q(sel), {
          ease: "sine.inOut",
          yoyo: true,
          repeat: -1,
          ...vars,
        });

      // Entrance, cloud ambience and the fade-out. Every width — on a phone
      // this is the whole hero.
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.set(landscape, { autoAlpha: 0, scale: 1.08 });
        gsap.set(q("[data-line-inner]"), { yPercent: 108, y: 0 });
        // No gsap.set for the headline: its from-state is the CSS above, and
        // per-line offsets would need a function-based value here. GSAP reads
        // the computed translateX (ems already resolved to px) and tweens it to
        // 0 — safe, unlike the % transforms elsewhere in this file, which
        // getComputedStyle also resolves to px and GSAP then double-applies.
        gsap.set(q("[data-fade-in]"), { autoAlpha: 0 });

        const intro = gsap.timeline({ defaults: { ease: "power2.out" } });
        intro
          .to(landscape, { autoAlpha: 1, scale: 1, duration: 1.8 }, 0)
          .to(
            q("[data-head-line]"),
            {
              x: 0,
              autoAlpha: 1,
              duration: 1.1,
              stagger: 0.08,
              ease: "power3.out",
            },
            0.15,
          )
          .to(
            q("[data-lede] [data-line-inner]"),
            { yPercent: 0, duration: 0.9, stagger: 0.09 },
            0.55,
          )
          .to(q("[data-fade-in]"), { autoAlpha: 1, duration: 0.7 }, 1.05);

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
        // Percentage ends are resolved against the viewport by ScrollTrigger
        // itself. Doing the same arithmetic in a function-based end means
        // reading window.innerHeight on every refresh — which on a phone fires
        // each time the URL bar shows or hides.
        gsap.to(q("[data-scroll-hint]"), {
          autoAlpha: 0,
          ease: "none",
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: "+=12%",
            scrub: true,
          },
        });

        return () => {
          gsap.set(
            [
              landscape,
              q("[data-line-inner]"),
              q("[data-head-line]"),
              q("[data-fade-in]"),
            ],
            { clearProps: "all" },
          );
        };
      });

      // Parallax and the heavy mountain-layer drifts: pointer-precision widths
      // only.
      //
      // On a phone the address bar collapsing on scroll fires a resize, which
      // refreshes ScrollTrigger, which re-measures a scrub anchored to a dvh
      // element — and the landscape jumps mid-gesture. Desktop emulators never
      // show it because they have no address bar to collapse. Continuously
      // scaling three full-bleed images is also the most expensive thing on the
      // page, and phones are where that costs the most.
      mm.add("(prefers-reduced-motion: no-preference) and (min-width: 768px)", () => {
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
          .to(q("[data-layer-bg]"), { yPercent: 7 }, 0)
          .to(q("[data-layer-mid]"), { yPercent: 3 }, 0)
          .to(q("[data-cloud='b'],[data-cloud='c']"), { yPercent: -7 }, 0)
          // Fires late because the parallax is still carrying the landscape
          // down the page at this point — it is trailing past the next section,
          // not sitting in the hero.
          .to(q("[data-landscape-fade]"), { opacity: 0, duration: 0.45 }, 0.5);
      });

      // The same fade, retimed for phones.
      //
      // Without the parallax the landscape no longer follows you down the page,
      // so the desktop timing would run entirely after the hero had scrolled
      // out of sight — a fade nobody can see. Here it plays across the hero's
      // own exit instead, so the landscape dissolves as it leaves rather than
      // simply sliding away.
      mm.add(
        "(prefers-reduced-motion: no-preference) and (max-width: 767px)",
        () => {
          gsap.to(q("[data-landscape-fade]"), {
            opacity: 0,
            ease: "none",
            scrollTrigger: {
              trigger: root.current,
              start: "top top",
              end: "bottom top",
              scrub: true,
            },
          });
        },
      );
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      id="top"
      data-panel
      className="relative h-dvh overflow-x-clip"
    >
      <div
        data-landscape-fade
        className="pointer-events-none absolute inset-0 z-0"
      >
      <div
        data-landscape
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

      <div className="relative z-30 h-full">
        <h1
          data-headline
          className="absolute top-[26.2%] left-[9.8vw] text-[clamp(3.25rem,11.3vw,14rem)] leading-[0.72] font-medium tracking-[-0.03em]"
        >
          {/* `slide` is where the line starts relative to its settled indent:
              "Learn" is already flush so it only fades, while the lower two
              begin nearer the column edge and travel right into the staircase.
              Ems, so the offset tracks the fluid type size. */}
          {[
            { text: "Learn", indent: "0em", slide: "0em" },
            { text: "to", indent: "0.40em", slide: "-0.28em" },
            { text: "test", indent: "0.86em", slide: "-0.60em" },
          ].map((line) => (
            <span
              key={line.text}
              data-head-line
              className="block"
              style={
                {
                  paddingLeft: line.indent,
                  "--slide": line.slide,
                } as React.CSSProperties
              }
            >
              {line.text}
            </span>
          ))}
        </h1>

        <div className="absolute top-[62%] left-[9.8vw] w-[74vw] md:top-[68.1%] md:left-[70vw] md:w-[min(17vw,16.5rem)] md:min-w-[13rem]">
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
