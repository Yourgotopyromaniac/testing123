"use client";

import { useEffect, useState } from "react";
import { MarkSpinner } from "@/components/mark-spinner";

/**
 * Typewriter status line, adapted from better-md-preview's ThinkingIndicator.
 *
 * The phrases describe the kind of work the model is doing rather than claiming
 * progress through it — we have no streaming signal, so a percentage or a step
 * counter would be invented. Cycling honest descriptions is the most a
 * non-streaming call can truthfully say.
 */

const READING = [
  "Reading the component",
  "Tracing the props",
  "Following the state",
  "Mapping the boundaries",
  "Hunting the edge cases",
  "Weighing what matters",
  "Looking for the real bug",
];

const WRITING = [
  "Writing the test",
  "Choosing the assertion",
  "Checking it can fail",
];

const TYPE_MS = 62;
const DELETE_MS = 30;
const HOLD_MS = 1150;
const TICK_MS = 100;

/**
 * `12.4s` under a minute, `2m 05.2s` beyond it. Seconds are zero-padded in the
 * minute form so the string keeps a constant width — paired with tabular
 * figures, the number stops shifting the layout on every tick.
 */
function formatElapsed(ms: number): string {
  const total = ms / 1000;
  if (total < 60) return `${total.toFixed(1)}s`;
  const minutes = Math.floor(total / 60);
  const seconds = total - minutes * 60;
  return `${minutes}m ${seconds.toFixed(1).padStart(4, "0")}s`;
}

function ElapsedTimer() {
  const [ms, setMs] = useState(0);

  useEffect(() => {
    // Anchored to a start stamp rather than accumulated per tick, so a throttled
    // background tab or a slow frame cannot make the clock drift slow.
    const start = Date.now();
    const id = setInterval(() => setMs(Date.now() - start), TICK_MS);
    return () => clearInterval(id);
  }, []);

  return (
    <span
      aria-hidden="true"
      className="font-mono text-[0.8125rem] tabular-nums text-ink-muted"
    >
      {formatElapsed(ms)}
    </span>
  );
}

export function ThinkingIndicator({
  phrases = READING,
  className = "",
  label = "Working",
  showTimer = false,
}: {
  phrases?: string[];
  className?: string;
  /** Announced to screen readers in place of the animation. */
  label?: string;
  /** Elapsed time since mount. Worth it on long waits, noise on short ones. */
  showTimer?: boolean;
}) {
  const [index, setIndex] = useState(0);
  const [text, setText] = useState("");
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const full = phrases[index % phrases.length]!;

    if (!deleting && text === full) {
      const t = setTimeout(() => setDeleting(true), HOLD_MS);
      return () => clearTimeout(t);
    }

    if (deleting && text === "") {
      setDeleting(false);
      setIndex((i) => (i + 1) % phrases.length);
      return;
    }

    const t = setTimeout(
      () =>
        setText((prev) =>
          deleting ? full.slice(0, prev.length - 1) : full.slice(0, prev.length + 1),
        ),
      deleting ? DELETE_MS : TYPE_MS,
    );
    return () => clearTimeout(t);
  }, [text, deleting, index, phrases]);

  return (
    <div role="status" className={`flex items-center gap-3 ${className}`}>
      <span className="sr-only">{label}</span>
      <MarkSpinner className="size-5 shrink-0 text-red" />
      {/* Reserving the longest phrase keeps the timer at a fixed x. Without it
          the timer slides on every typed character, which reads as jitter. */}
      <span
        aria-hidden="true"
        className="text-[0.9375rem] text-ink"
        style={
          showTimer
            ? { minWidth: `${Math.max(...phrases.map((p) => p.length))}ch` }
            : undefined
        }
      >
        {text}
        <span className="caret" />
      </span>
      {showTimer && <ElapsedTimer />}
    </div>
  );
}

export { READING, WRITING };
