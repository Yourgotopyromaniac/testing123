"use client";

import { Fragment, useMemo, useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/gsap";

const REST_OPACITY = 0.22;

type GhostHeadlineProps = {
  text: string;
  accent?: string;
  kicker?: string;
  className?: string;
  as?: "h1" | "h2";
};

export function GhostHeadline({
  text,
  accent,
  kicker,
  className = "",
  as: Tag = "h2",
}: GhostHeadlineProps) {
  const root = useRef<HTMLDivElement>(null);

  const words = useMemo(() => {
    const from = accent ? text.indexOf(accent) : -1;
    const to = from >= 0 ? from + accent!.length : -1;

    const out: { chars: { ch: string; accent: boolean }[] }[] = [];
    let current: { chars: { ch: string; accent: boolean }[] } | null = null;

    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (ch === " ") {
        current = null;
        continue;
      }
      if (!current) {
        current = { chars: [] };
        out.push(current);
      }
      current.chars.push({ ch, accent: from >= 0 && i >= from && i < to });
    }
    return out;
  }, [text, accent]);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);

      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        const chars = q("[data-ghost-char]");
        if (!chars.length) return;

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: root.current,
            start: "top 80%",
            end: "center center",
            scrub: true,
            invalidateOnRefresh: true,
          },
          defaults: { ease: "none" },
        });
        gsap.set(chars, { opacity: REST_OPACITY });
        tl.to(
          chars,
          { opacity: 1, duration: 0.12, stagger: { amount: 1, from: "start" } },
          0,
        ).fromTo(
          q("[data-ghost-shift]"),
          { y: 60 },
          { y: 0, duration: 1.3 },
          0,
        );

        if (kicker) {
          tl.fromTo(
            q("[data-ghost-kicker]"),
            { opacity: 0 },
            { opacity: 1, duration: 0.45 },
            0,
          );
        }
      });
    },
    { scope: root, dependencies: [words] },
  );

  return (
    <div ref={root} className={className}>
      <div data-ghost-shift>
        {kicker && (
          <p
            data-ghost-kicker
            className="mb-[3.2rem] text-[0.875rem] tracking-normal text-ink-muted"
          >
            {kicker}
          </p>
        )}
        <Tag className="text-balance" aria-label={text}>
          <span aria-hidden="true">
            {words.map((word, wi) => (
              <Fragment key={wi}>
                <span className="whitespace-nowrap">
                  {word.chars.map((c, ci) => (
                    <span
                      key={ci}
                      data-ghost-char
                      className={c.accent ? "text-red" : undefined}
                    >
                      {c.ch}
                    </span>
                  ))}
                </span>
                {wi < words.length - 1 ? " " : null}
              </Fragment>
            ))}
          </span>
        </Tag>
      </div>
    </div>
  );
}
