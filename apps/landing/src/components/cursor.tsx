"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "@/lib/gsap";

const DEFAULT_LABELS: Record<string, string> = {
  drag: "DRAG",
  view: "VIEW",
};

/**
 * Custom cursor: a small red dot trailing the pointer, plus a label disc
 * that inflates over [data-cursor] targets (spec §4.2).
 *   data-cursor="link"            → modest inflate, no label
 *   data-cursor="drag" | "view"   → full inflate + DRAG/VIEW label
 *   data-cursor-label="LinkedIn"  → overrides the label text
 * Fine pointers only; absent on touch and under reduced motion.
 */
export function Cursor() {
  const [enabled, setEnabled] = useState(false);
  const dotRef = useRef<HTMLDivElement>(null);
  const discRef = useRef<SVGSVGElement>(null);
  const labelRef = useRef<SVGTextElement>(null);

  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setEnabled(fine && !reduced);
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const dot = dotRef.current;
    const disc = discRef.current;
    const label = labelRef.current;
    if (!dot || !disc || !label) return;

    gsap.set([dot, disc], { xPercent: -50, yPercent: -50, autoAlpha: 0 });
    gsap.set(disc, { scale: 0 });

    const dotX = gsap.quickTo(dot, "x", { duration: 0.35, ease: "power3" });
    const dotY = gsap.quickTo(dot, "y", { duration: 0.35, ease: "power3" });
    const discX = gsap.quickTo(disc, "x", { duration: 0.5, ease: "power3" });
    const discY = gsap.quickTo(disc, "y", { duration: 0.5, ease: "power3" });

    let seen = false;
    const onMove = (e: PointerEvent) => {
      if (!seen) {
        // First event: place both elements instantly, then reveal.
        seen = true;
        gsap.set([dot, disc], { x: e.clientX, y: e.clientY });
        gsap.to([dot, disc], { autoAlpha: 1, duration: 0.2 });
      }
      dotX(e.clientX);
      dotY(e.clientY);
      discX(e.clientX);
      discY(e.clientY);
    };

    const setState = (state: string | null, labelText: string) => {
      document.documentElement.style.cursor = state ? "none" : "";
      // The dot hides whenever the disc is up. Both were being drawn, and at
      // speed the dot outruns the slower-trailing disc and pops out the side.
      const dotVisible = !state || state === "link";
      gsap.to(dot, {
        autoAlpha: dotVisible ? 1 : 0,
        duration: 0.2,
        overwrite: "auto",
      });

      if (state === "link") {
        gsap.to(disc, { scale: 0.36, duration: 0.3, ease: "power2.out" });
        gsap.to(label, { autoAlpha: 0, duration: 0.15 });
      } else if (state) {
        label.textContent = labelText;
        gsap.to(disc, { scale: 1, duration: 0.3, ease: "power2.out" });
        gsap.to(label, {
          autoAlpha: 1,
          duration: 0.2,
          delay: 0.06,
          ease: "power2.out",
        });
      } else {
        gsap.to(disc, { scale: 0, duration: 0.3, ease: "power2.out" });
        gsap.to(label, { autoAlpha: 0, duration: 0.15 });
      }
    };

    const targetOf = (e: Event) =>
      (e.target as Element | null)?.closest?.("[data-cursor]") ?? null;

    const onOver = (e: PointerEvent) => {
      const t = targetOf(e);
      if (!t) return;
      const state = t.getAttribute("data-cursor") ?? "link";
      const labelText =
        t.getAttribute("data-cursor-label") ?? DEFAULT_LABELS[state] ?? "";
      setState(state, labelText);
    };
    const onOut = (e: PointerEvent) => {
      const t = targetOf(e);
      if (!t) return;
      const next = (e.relatedTarget as Element | null)?.closest?.("[data-cursor]");
      if (next !== t) setState(null, "");
    };

    const onLeaveWindow = () => {
      seen = false;
      gsap.to([dot, disc], { autoAlpha: 0, duration: 0.2 });
      setState(null, "");
    };

    document.addEventListener("pointermove", onMove);
    document.addEventListener("pointerover", onOver);
    document.addEventListener("pointerout", onOut);
    document.documentElement.addEventListener("pointerleave", onLeaveWindow);

    return () => {
      document.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerover", onOver);
      document.removeEventListener("pointerout", onOut);
      document.documentElement.removeEventListener("pointerleave", onLeaveWindow);
      document.documentElement.style.cursor = "";
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-50">
      {/* The label is KNOCKED OUT of the disc, not drawn on top of it — the page
          shows through the lettering. CSS can't do that (`mix-blend-mode` has no
          destination-out; that's a canvas operator), so the disc is an SVG whose
          circle carries a luminance mask: white rect = keep, black text = hole.
          Fading the text's opacity fades the hole, because black-at-0 composites
          back to white. The circle is slightly translucent so whatever is behind
          tints it, as in the reference. */}
      <svg
        ref={discRef}
        viewBox="0 0 112 112"
        className="fixed top-0 left-0 size-[80px] overflow-visible"
      >
        <defs>
          <mask id="cursor-knockout">
            <rect width="112" height="112" fill="#fff" />
            <text
              ref={labelRef}
              x="56"
              y="56"
              textAnchor="middle"
              dominantBaseline="central"
              className="fill-black text-[11px] font-bold tracking-[0.14em] uppercase opacity-0"
            />
          </mask>
        </defs>
        <circle
          cx="56"
          cy="56"
          r="56"
          fill="var(--red)"
          fillOpacity="0.88"
          mask="url(#cursor-knockout)"
        />
      </svg>
      <div ref={dotRef} className="fixed top-0 left-0 size-2 rounded-full bg-red" />
    </div>
  );
}
