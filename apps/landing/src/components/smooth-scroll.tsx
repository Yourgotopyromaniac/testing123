"use client";

import { ReactLenis, type LenisRef } from "lenis/react";
import { useEffect, useRef, useState } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";

/**
 * Lenis smooth scroll driven by the GSAP ticker (single rAF loop), plus
 * soft snapping to [data-panel] section starts. Under
 * prefers-reduced-motion both smoothing and snapping are disabled and
 * children render on native scroll.
 */
export function SmoothScroll({ children }: { children: React.ReactNode }) {
  const lenisRef = useRef<LenisRef>(null);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    if (reduced) return;
    // Resolve the instance inside the tick, never once up front. ReactLenis
    // populates this ref on its own commit, so reading it here and bailing on
    // undefined left the ticker unregistered for the life of the page — and
    // because autoRaf is off, Lenis then swallowed every wheel event without
    // ever scrolling. Only dragging the scrollbar worked.
    let bound = false;
    const update = (time: number) => {
      const lenis = lenisRef.current?.lenis;
      if (!lenis) return;
      if (!bound) {
        lenis.on("scroll", ScrollTrigger.update);
        bound = true;
      }
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(update);
    gsap.ticker.lagSmoothing(0);

    // Soft-snap to panel starts; snapTo is a function so it survives resizes.
    //
    // Everything here is expressed in THIS trigger's coordinate space, taken
    // from `self`, and never from a fresh ScrollTrigger.maxScroll() call.
    // ScrollTrigger hands snapTo a progress measured against the range it
    // cached at refresh, and converts the returned progress back with that same
    // cached range — but the document shrinks by ~126px after load as images
    // settle, so a separately-queried maxScroll disagrees with it. Dividing
    // offsetTop by the live value and letting ScrollTrigger multiply back by
    // the cached one parked the page ~110px past every panel start: it arrived
    // at the boundary correctly, sat there, then the snap dragged it off.
    const snap = ScrollTrigger.create({
      start: 0,
      end: () => ScrollTrigger.maxScroll(window),
      invalidateOnRefresh: true,
      snap: {
        snapTo: (value, self) => {
          const span = self ? self.end - self.start : 0;
          if (!span) return value;
          const points = gsap.utils
            .toArray<HTMLElement>("[data-panel]")
            .map((el) => (el.offsetTop - self!.start) / span)
            .filter((p) => p >= 0 && p <= 1);
          let best = value;
          // Threshold is a slice of the VIEWPORT, not of the whole document.
          // As a fraction of the range it grew with every section added — by
          // five panels 8% was ~360px, so the snap grabbed the page halfway
          // through a panel and swallowed the scrub-linked reveals whole.
          let bestDist = (0.18 * window.innerHeight) / span;
          for (const p of points) {
            const d = Math.abs(p - value);
            if (d < bestDist) {
              best = p;
              bestDist = d;
            }
          }
          return best;
        },
        duration: 0.8,
        ease: "power2.inOut",
        delay: 0.1,
      },
    });

    return () => {
      snap.kill();
      gsap.ticker.remove(update);
      lenisRef.current?.lenis?.off("scroll", ScrollTrigger.update);
    };
  }, [reduced]);

  if (reduced) return <>{children}</>;

  return (
    <ReactLenis root ref={lenisRef} options={{ lerp: 0.1, autoRaf: false }}>
      {children}
    </ReactLenis>
  );
}
