"use client";

import { useRef } from "react";
import { Highlight } from "prism-react-renderer";
import { syntaxTheme } from "@/lib/syntax-theme";

/**
 * A textarea with syntax highlighting behind it.
 *
 * A <textarea> renders plain text and nothing can change that, so the standard
 * trick applies: a highlighted <pre> sits underneath, and the textarea on top
 * has transparent text with a visible caret. The illusion holds only while both
 * layers agree exactly on font, size, line height, padding and wrapping — hence
 * METRICS below, shared by both rather than written twice.
 *
 * Colours come from the same `syntaxTheme` as the read-only CodeBlock, so the
 * editor and the revealed tests are the same language visually.
 */

/** Applied to both layers. Any divergence here shows up as drifting text. */
const METRICS = "p-4 font-mono text-[0.8125rem] leading-[1.6]";

/**
 * Above this, highlighting is dropped and the textarea renders its own text.
 *
 * Tokenising 15k characters measures ~8ms median / ~16ms p95, which is
 * survivable on its own — but React then reconciles a few thousand token spans
 * on every keystroke, and that is what would make typing feel heavy. Documents
 * this large are uploaded rather than typed, so the trade is worth it. The
 * threshold sits below the 15k input cap so the degradation is visible before
 * the limit rather than at it.
 */
const HIGHLIGHT_LIMIT = 12_000;

export function CodeEditor({
  id,
  value,
  onChange,
  rows = 16,
  dragging = false,
}: {
  id?: string;
  value: string;
  onChange: (next: string) => void;
  rows?: number;
  /** Files are being dragged over the field. */
  dragging?: boolean;
}) {
  const preRef = useRef<HTMLPreElement>(null);
  const highlighted = value.length <= HIGHLIGHT_LIMIT;

  return (
    <div
      className={`relative border bg-surface transition-colors focus-within:border-ink ${
        dragging ? "border-red" : "border-hairline"
      }`}
    >
      {highlighted && (
        <Highlight
          theme={syntaxTheme}
          // Trailing newline keeps the final line present in the <pre>; without
          // it the last line can lose its box and the layers drift by a row.
          code={value + "\n"}
          language="tsx"
        >
          {({ style, tokens, getLineProps, getTokenProps }) => (
            <pre
              ref={preRef}
              aria-hidden="true"
              style={style}
              className={`pointer-events-none absolute inset-0 overflow-hidden whitespace-pre ${METRICS}`}
            >
              {tokens.map((line, i) => (
                // eslint-disable-next-line react/jsx-key
                <span {...getLineProps({ line })} key={i} className="block">
                  {line.map((token, j) => (
                    // eslint-disable-next-line react/jsx-key
                    <span {...getTokenProps({ token })} key={j} />
                  ))}
                </span>
              ))}
            </pre>
          )}
        </Highlight>
      )}

      <textarea
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onScroll={(e) => {
          // The textarea owns scrolling; the <pre> is dragged along behind it.
          const el = e.currentTarget;
          const pre = preRef.current;
          if (pre) {
            pre.scrollTop = el.scrollTop;
            pre.scrollLeft = el.scrollLeft;
          }
        }}
        spellCheck={false}
        rows={rows}
        // No soft wrap, matching the read-only CodeBlock and every real editor.
        // It also removes any chance of the two layers wrapping differently.
        wrap="off"
        className={`relative block w-full resize-y overflow-auto whitespace-pre bg-transparent caret-ink focus:outline-none ${METRICS} ${
          highlighted ? "text-transparent" : "text-ink"
        }`}
      />
    </div>
  );
}

export { HIGHLIGHT_LIMIT };
