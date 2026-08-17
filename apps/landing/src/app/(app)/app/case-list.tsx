"use client";

import { useState } from "react";
import { Highlight } from "prism-react-renderer";
import type { TestCase } from "@/lib/ai/schema";
import { syntaxTheme } from "@/lib/syntax-theme";
import { CodeBlockSkeleton } from "./skeletons";

export const ACTION_BUTTON =
  "border border-hairline px-3.5 py-2 text-[0.8125rem] text-ink transition-colors hover:border-ink disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:border-hairline";

function CopyButton({
  text,
  label = "Copy",
  disabled = false,
  variant = "inline",
}: {
  text: string;
  label?: string;
  disabled?: boolean;
  variant?: "inline" | "button";
}) {
  const [copied, setCopied] = useState(false);

  return (
    <button
      type="button"
      data-cursor="link"
      disabled={disabled}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setCopied(true);
          setTimeout(() => setCopied(false), 1600);
        } catch {
          setCopied(false);
        }
      }}
      className={
        variant === "button"
          ? ACTION_BUTTON
          : "text-[0.75rem] tracking-[0.04em] text-ink-muted uppercase transition-colors hover:text-ink disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:text-ink-muted"
      }
    >
      {copied ? "Copied" : label}
    </button>
  );
}

export function CodeBlock({ code, name }: { code: string; name: string }) {
  return (
    <figure className="border border-hairline bg-surface">
      <figcaption className="flex items-center justify-between gap-4 border-b border-hairline px-4 py-2.5">
        <span className="font-mono text-[0.6875rem] text-ink-muted">
          {name}
        </span>
        <CopyButton text={code} />
      </figcaption>
      <Highlight theme={syntaxTheme} code={code.trimEnd()} language="tsx">
        {({ style, tokens, getLineProps, getTokenProps }) => (
          <pre
            style={style}
            className="overflow-x-auto p-4 font-mono text-[0.75rem] leading-[1.65]"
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
    </figure>
  );
}

function Mocks({ mocks }: { mocks: TestCase["mocks"] }) {
  if (mocks.length === 0) return null;

  return (
    <ul className="mt-3 space-y-1.5">
      {mocks.map((m) => (
        <li
          key={m.target}
          className="flex flex-wrap items-baseline gap-x-2 text-[0.75rem] leading-[1.5]"
        >
          <span
            className={
              m.boundary === "internal"
                ? "tracking-[0.06em] text-red uppercase"
                : "tracking-[0.06em] text-signal-ok uppercase"
            }
          >
            Mocks {m.boundary}
          </span>
          <code className="font-mono text-ink">{m.target}</code>
          <span className="text-ink-muted">— {m.justification}</span>
        </li>
      ))}
    </ul>
  );
}

export function CaseRow({
  item,
  code,
  pending,
  onReveal,
}: {
  item: TestCase;
  code?: string;
  pending: boolean;
  onReveal: (id: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [asked, setAsked] = useState(false);
  const revealed = code !== undefined;
  const failed = asked && !pending && !revealed;

  return (
    <li className="border-t border-hairline py-6">
      <div className="flex items-start gap-4">
        <span className="mt-[0.2rem] w-[7.5rem] shrink-0 text-[0.6875rem] tracking-[0.08em] text-ink-muted uppercase max-md:w-auto">
          {item.kind}
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="text-[0.9375rem] leading-snug">{item.title}</h3>
          <p className="mt-2 max-w-[62ch] text-[0.875rem] leading-[1.6] text-ink/75">
            {item.reasoning}
          </p>

          <p className="mt-3 max-w-[62ch] border-l-2 border-hairline pl-3 text-[0.8125rem] leading-[1.55] text-ink-muted">
            <span className="tracking-[0.06em] text-ink uppercase">Catches</span>{" "}
            {item.catches}
          </p>

          <Mocks mocks={item.mocks} />

          <button
            type="button"
            data-cursor="link"
            aria-expanded={open}
            disabled={pending}
            onClick={() => {
              if (!revealed) {
                setAsked(true);
                onReveal(item.id);
              }
              setOpen((v) => !v);
            }}
            className="nav-link mt-4 text-[0.8125rem] text-red disabled:cursor-wait disabled:opacity-60"
          >
            {pending ? "Writing the test" : open ? "Hide the test" : "Reveal the test"}
          </button>
          {open && (
            <div className="mt-4">
              {revealed ? (
                <CodeBlock code={code} name={`${item.id}.test.tsx`} />
              ) : failed ? (
                <p className="border border-hairline bg-surface p-4 text-[0.8125rem] leading-[1.6] text-ink-muted">
                  That test could not be written. Try revealing it again.
                </p>
              ) : (
                <CodeBlockSkeleton />
              )}
            </div>
          )}
        </div>
      </div>
    </li>
  );
}

export { CopyButton };
