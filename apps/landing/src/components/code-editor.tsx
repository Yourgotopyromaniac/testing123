"use client";

import { useRef } from "react";
import { Highlight } from "prism-react-renderer";
import { syntaxTheme } from "@/lib/syntax-theme";


const METRICS = "p-4 font-mono text-[0.8125rem] leading-[1.6]";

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
          const el = e.currentTarget;
          const pre = preRef.current;
          if (pre) {
            pre.scrollTop = el.scrollTop;
            pre.scrollLeft = el.scrollLeft;
          }
        }}
        spellCheck={false}
        rows={rows}
        wrap="off"
        className={`relative block w-full resize-y overflow-auto whitespace-pre bg-transparent caret-ink focus:outline-none ${METRICS} ${
          highlighted ? "text-transparent" : "text-ink"
        }`}
      />
    </div>
  );
}

export { HIGHLIGHT_LIMIT };
