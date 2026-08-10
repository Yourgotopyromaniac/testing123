"use client";

import { useState } from "react";
import type { TestCase } from "./sample-run";

function CopyButton({
  text,
  label = "Copy",
}: {
  text: string;
  label?: string;
}) {
  const [copied, setCopied] = useState(false);

  return (
    <button
      type="button"
      data-cursor="link"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setCopied(true);
          setTimeout(() => setCopied(false), 1600);
        } catch {
          setCopied(false);
        }
      }}
      className="text-[0.75rem] tracking-[0.04em] text-ink-muted uppercase transition-colors hover:text-ink"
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
      <pre className="overflow-x-auto p-4 font-mono text-[0.75rem] leading-[1.65]">
        <code>{code}</code>
      </pre>
    </figure>
  );
}

export function CaseRow({ item }: { item: TestCase }) {
  const [showCode, setShowCode] = useState(false);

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

          <button
            type="button"
            data-cursor="link"
            aria-expanded={showCode}
            onClick={() => setShowCode((v) => !v)}
            className="nav-link mt-4 text-[0.8125rem] text-red"
          >
            {showCode ? "Hide the test" : "Reveal the test"}
          </button>

          {showCode && (
            <div className="mt-4">
              <CodeBlock code={item.code} name={`${item.id}.test.tsx`} />
            </div>
          )}
        </div>
      </div>
    </li>
  );
}

export { CopyButton };
