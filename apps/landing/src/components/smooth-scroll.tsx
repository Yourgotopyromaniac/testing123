"use client";

import { ReactLenis, type LenisRef } from "lenis/react";
import { useEffect, useRef, useState } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";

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
    <ReactLenis
      root
      ref={lenisRef}
      options={{ lerp: 0.1, autoRaf: false, anchors: { immediate: true } }}
    >
      {children}
    </ReactLenis>
  );
}
