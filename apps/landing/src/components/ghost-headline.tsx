"use client";

import { Fragment, useMemo, useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/gsap";

/**
 * Ghost-reveal headline — spec §3.1, the recurring section entrance
 * (visible at 0:04, 0:09, 0:22, 0:295, 0:325 in docs/screen-recording.mp4).
 *
 * What the reference actually does is a *per-character* sweep in reading
 * order: each glyph goes from knocked-back grey to full ink, scrubbed to
 * scroll, so the transition lands mid-word (you can catch it inside
 * "investment" at 0:04.2 and on the final "h" of "growth" at 0:04.7). The
 * spec's shorthand — "enters at ~5% opacity, translated down ~60px" — reads
 * as a whole-block fade; that's the block-level part, which is here too, but
 * on its own it misses the sweep entirely.
 *
 * The knock-back is opacity rather than a colour tween so the house rule in
 * §5 holds (transform/opacity only) and so it composites correctly over the
 * hero landscape, which is still parallaxing behind this section.
 */

const REST_OPACITY = 0.22;

type GhostHeadlineProps = {
  text: string;
  /** Substring rendered in the signature red (the mixed-colour headline, §1). */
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

  // Words stay whole (nowrap) so only the spaces between them are break
  // opportunities; characters are plain inline spans, not inline-block, which
  // would otherwise disable kerning across the whole headline.
  //
  // Walk the original string once and ask each character whether it falls in
  // the accent range, rather than splitting into parts and stitching them back
  // together — the stitching merged the first accented word onto the preceding
  // one whenever the accent began at a word boundary ("Knowwhat to test").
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
            // Held off until the headline is a fifth of the way up the
            // viewport. Starting at "top bottom" meant the first characters
            // stripped while the line was still hugging the bottom edge, where
            // it reads as already-dark text rather than as a reveal.
            start: "top 80%",
            // Anchored to the settled state, not an arbitrary offset. These
            // panels snap, and the snap point *is* "section centred" — an end
            // like "top 30%" sits past it, so the tail of the sweep was never
            // reachable and the last characters stayed grey at rest.
            end: "center center",
            scrub: true,
            invalidateOnRefresh: true,
          },
          defaults: { ease: "none" },
        });

        // Set the knocked-back state up front rather than relying on fromTo:
        // in a staggered fromTo the "from" is only forced on targets whose
        // sub-tween has started, so every character after the first stayed at
        // full ink until the sweep reached it — the reveal ran backwards.
        gsap.set(chars, { opacity: REST_OPACITY });

        // Short per-character duration against a long stagger: that ratio is
        // what makes the wipe legible. At duration 0.3 the leading edge was
        // ~a third of the sentence wide, so nothing ever looked like it was
        // "stripping" — every character was mid-fade at once.
        tl.to(
          chars,
          { opacity: 1, duration: 0.12, stagger: { amount: 1, from: "start" } },
          0,
        ).fromTo(
          // Inner wrapper, not the trigger element: transforming the thing
          // ScrollTrigger measures invites the start/end to drift on refresh.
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
      {/* tracking-normal below is load-bearing. Callers set display tracking on
          the wrapper, and an em letter-spacing resolves against the element that
          declares it, then inherits as absolute px — so the headline's -0.025em
          arrived here as -1.4px against 14px text and closed the word spaces up
          ("About Testing123" → "AboutTesting123"). */}
      {kicker && (
        <p
          data-ghost-kicker
          className="mb-[3.2rem] text-[0.875rem] tracking-normal text-ink-muted"
        >
          {kicker}
        </p>
      )}
      {/* The split is decoration: expose the sentence once, to assistive tech
          and to the clipboard, and hide the per-character scaffolding. */}
      <Tag className="text-balance" aria-label={text}>
        <span aria-hidden="true">
          {words.map((word, wi) => (
            // The space has to sit OUTSIDE the nowrap span. Inside it, the only
            // break opportunity in the headline is itself un-breakable, so the
            // whole sentence renders as one row and bleeds off the viewport.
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
