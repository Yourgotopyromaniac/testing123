"use client";

import { useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/gsap";
import {
  SYSTEM_DARK,
  THEME_CHOICES,
  THEME_LABELS,
  type ThemeChoice,
  applyChoice,
  readChoice,
  storeChoice,
} from "@/lib/theme";

const GLYPHS: Record<ThemeChoice, React.ReactNode> = {
  light: (
    <>
      <circle cx="8" cy="8" r="2.9" />
      <path d="M8 1.3v1.7M8 13v1.7M14.7 8H13M3 8H1.3M12.74 3.26l-1.2 1.2M4.46 11.54l-1.2 1.2M12.74 12.74l-1.2-1.2M4.46 4.46l-1.2-1.2" />
    </>
  ),
  system: (
    <>
      <circle cx="8" cy="8" r="4.9" />
      <path d="M8 3.1a4.9 4.9 0 0 0 0 9.8Z" fill="currentColor" stroke="none" />
    </>
  ),
  dark: <path d="M13.4 9.7A5.7 5.7 0 0 1 6.3 2.6a5.8 5.8 0 1 0 7.1 7.1Z" />,
};

function Glyph({ choice }: { choice: ThemeChoice }) {
  return (
    <svg
      viewBox="0 0 16 16"
      aria-hidden="true"
      className="size-[0.875rem] overflow-visible lg:size-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.25"
      strokeLinecap="round"
    >
      {GLYPHS[choice]}
    </svg>
  );
}

const MAGNET = 0.34;

const OPEN_DUR = 0.42;
const CLOSE_DELAY = 620;

export function ThemeSwitch({ className = "" }: { className?: string }) {
  const root = useRef<HTMLDivElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLSpanElement>(null);
  const block = useRef<HTMLSpanElement>(null);
  const knock = useRef<HTMLSpanElement>(null);
  const [choice, setChoice] = useState<ThemeChoice | null>(null);
  const [tipAt, setTipAt] = useState(1);
  const [tipOn, setTipOn] = useState(false);
  const active = useRef<ThemeChoice | null>(null);
  const canHover = useRef(true);
  const place = useRef<(stop: number) => void>(() => {});
  const setOpen = useRef<(open: boolean, instant?: boolean) => void>(() => {});
  const closeTimer = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );

  useGSAP(
    () => {
      const el = root.current;
      const r = rail.current;
      const f = frame.current;
      const b = block.current;
      const k = knock.current;
      if (!el || !r || !f || !b || !k) return;

      const current = readChoice();
      setChoice(current);
      active.current = current;
      applyChoice(current);

      const reduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      const hoverable = window.matchMedia("(hover: hover)").matches;
      canHover.current = hoverable;
      const duration = reduced ? 0 : 0.55;

      const toBlock = gsap.quickTo(b, "xPercent", {
        duration,
        ease: "power3.out",
      });
      const toKnock = gsap.quickTo(k, "xPercent", {
        duration,
        ease: "power3.out",
      });
      place.current = (stop: number) => {
        toBlock(stop * 100);
        toKnock((-stop * 100) / 3);
      };

      let open = true;
      setOpen.current = (next, instant = false) => {
        // Without hover the rail is simply always out, so there is no state to
        // animate. A tap still emits pointerenter/pointerleave, which would
        // otherwise schedule a collapse that then snaps back the moment
        // clearProps hands the width to the (hover: none) rule.
        if (!hoverable || next === open) return;
        open = next;
        const stop = THEME_CHOICES.indexOf(active.current ?? "system");
        const d = reduced || instant ? 0 : OPEN_DUR;
        const span = r.offsetWidth;
        gsap.to(el, {
          width: next ? span : span / 3,
          duration: d,
          ease: "power3.out",
          overwrite: "auto",
          onComplete: () => {
            if (!next) gsap.set(el, { clearProps: "width" });
          },
        });
        gsap.to(r, {
          xPercent: next ? 0 : (-stop * 100) / 3,
          duration: d,
          ease: "power3.out",
          overwrite: "auto",
        });
        gsap.to([f, b], {
          autoAlpha: next ? 1 : 0,
          duration: d ? (next ? 0.28 : 0.18) : 0,
          delay: d && next ? 0.12 : 0,
          stagger: d ? (next ? 0.05 : -0.05) : 0,
          overwrite: "auto",
        });
      };
      const stop = THEME_CHOICES.indexOf(current);
      gsap.set(b, { xPercent: stop * 100, x: 0 });
      gsap.set(k, { xPercent: (-stop * 100) / 3, x: 0 });
      if (hoverable) {
        open = false;
        gsap.set(r, { xPercent: (-stop * 100) / 3, x: 0 });
        gsap.set([f, b], { autoAlpha: 0 });
      }

      const mq = window.matchMedia(SYSTEM_DARK);
      const onSystem = () => {
        if (readChoice() === "system") applyChoice("system");
      };
      mq.addEventListener("change", onSystem);
      return () => {
        clearTimeout(closeTimer.current);
        mq.removeEventListener("change", onSystem);
      };
    },
    { scope: root },
  );

  const openNow = () => {
    clearTimeout(closeTimer.current);
    setOpen.current(true);
  };

  const closeSoon = () => {
    clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setOpen.current(false), CLOSE_DELAY);
  };

  // Lean and tooltip are both answers to a pointer resting somewhere. A tap has
  // no such state, so on touch they stay out of the way entirely.
  const point = (i: number) => {
    if (!canHover.current) return;
    lean(i);
    setTipAt(i);
    setTipOn(true);
  };

  const unpoint = () => {
    if (!canHover.current) return;
    lean(null);
    setTipOn(false);
  };

  const select = (next: ThemeChoice) => {
    setChoice(next);
    active.current = next;
    storeChoice(next);
    applyChoice(next);
    place.current(THEME_CHOICES.indexOf(next));

    const cell = knock.current?.children[THEME_CHOICES.indexOf(next)];
    if (
      cell &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      gsap.fromTo(
        cell,
        { scale: 0.72 },
        { scale: 1, duration: 0.5, ease: "back.out(2.6)", delay: 0.1 },
      );
    }
  };

  const lean = (toward: number | null) => {
    if (active.current === null) return;
    const at = THEME_CHOICES.indexOf(active.current);
    place.current(
      toward === null || toward === at
        ? at
        : at + MAGNET * Math.sign(toward - at),
    );
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    const at = THEME_CHOICES.indexOf(active.current ?? "system");
    const to =
      e.key === "ArrowRight" || e.key === "ArrowDown"
        ? (at + 1) % THEME_CHOICES.length
        : e.key === "ArrowLeft" || e.key === "ArrowUp"
          ? (at - 1 + THEME_CHOICES.length) % THEME_CHOICES.length
          : e.key === "Home"
            ? 0
            : e.key === "End"
              ? THEME_CHOICES.length - 1
              : -1;
    if (to < 0) return;
    e.preventDefault();
    select(THEME_CHOICES[to]);
    (
      root.current?.querySelectorAll("button")[to] as HTMLElement | undefined
    )?.focus();
  };

  return (
    <div
      ref={root}
      onKeyDown={onKeyDown}
      onPointerEnter={openNow}
      onPointerLeave={() => {
        unpoint();
        closeSoon();
      }}
      data-theme-switch
      className={`relative h-7 w-7 shrink-0 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-red lg:h-8 lg:w-8 ${className}`}
    >
      <div className="absolute inset-0 overflow-hidden">
        <div
          ref={rail}
          role="radiogroup"
          aria-label="Colour theme"
          data-theme-rail
          className="absolute inset-y-0 left-0 flex w-[5.25rem] lg:w-24"
        >
          <span
            ref={block}
            aria-hidden="true"
            data-theme-block
            className="pointer-events-none absolute inset-y-0 left-0 z-20 w-1/3 overflow-hidden bg-ink"
          >
            <span
              ref={knock}
              data-theme-knockout
              className="absolute inset-y-0 left-0 flex w-[300%] text-paper"
            >
              {THEME_CHOICES.map((c) => (
                <span key={c} className="grid flex-1 place-items-center">
                  <Glyph choice={c} />
                </span>
              ))}
            </span>
          </span>

          {THEME_CHOICES.map((c, i) => (
            <button
              key={c}
              type="button"
              role="radio"
              aria-checked={choice === null ? undefined : choice === c}
              aria-label={THEME_LABELS[c]}
              tabIndex={choice === null || choice === c ? 0 : -1}
              onClick={() => select(c)}
              onPointerEnter={() => point(i)}
              onFocus={() => {
                openNow();
                point(i);
              }}
              onBlur={() => {
                unpoint();
                closeSoon();
              }}
              className="relative z-10 grid flex-1 place-items-center text-ink opacity-45 transition-opacity duration-200 outline-none hover:opacity-100 aria-checked:opacity-100"
            >
              <Glyph choice={c} />
            </button>
          ))}
        </div>
      </div>
      <span
        ref={frame}
        aria-hidden="true"
        data-theme-frame
        className="pointer-events-none absolute inset-0 z-30 border border-hairline"
      />
      <span
        aria-hidden="true"
        data-theme-tip
        style={{ left: `${(tipAt + 0.5) * (100 / 3)}%` }}
        className={`pointer-events-none absolute top-full z-30 mt-2 -translate-x-1/2 border border-hairline bg-paper px-2 py-1 text-[0.5rem] leading-none tracking-[0.22em] whitespace-nowrap text-ink uppercase transition-[opacity,left] duration-300 ${
          tipOn ? "opacity-100" : "opacity-0"
        }`}
      >
        {THEME_LABELS[THEME_CHOICES[tipAt]]}
      </span>
    </div>
  );
}
