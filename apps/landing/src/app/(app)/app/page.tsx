"use client";

import { useState } from "react";
import { SAMPLE_CASES, SAMPLE_COMPONENT, type TestCase } from "./sample-run";

/**
 * The tool — one page, pre-baked. Layout follows the investor-portal reference:
 * a slim bar, a single narrow centred column, labelled fields with hairline
 * borders, a solid ink button, and the wireframe mesh bleeding off the bottom.
 *
 * The flow is the product's own: paste, commit a prediction, then generate —
 * and the reasoning stays hidden behind a per-case reveal, because handing it
 * over immediately removes the reason to predict at all.
 *
 * Uploads are stubbed rather than hidden: the control is present and visibly
 * unavailable, which reads as "not yet" instead of "not planned".
 */

type Stage = "input" | "results";

function CaseRow({ item, open, onToggle }: { item: TestCase; open: boolean; onToggle: () => void }) {
  return (
    <li className="border-t border-hairline">
      <button
        type="button"
        onClick={onToggle}
        data-cursor="link"
        aria-expanded={open}
        className="flex w-full items-start gap-4 py-5 text-left"
      >
        <span className="mt-[0.15rem] w-[7.5rem] shrink-0 text-[0.6875rem] tracking-[0.08em] text-ink-muted uppercase">
          {item.kind}
        </span>
        <span className="flex-1 text-[0.9375rem] leading-snug">{item.title}</span>
        <span
          aria-hidden="true"
          className="mt-[0.15rem] shrink-0 text-[0.75rem] text-red"
        >
          {open ? "Hide" : "Why"}
        </span>
      </button>
      {open && (
        <p className="max-w-[62ch] pb-6 pl-[8.5rem] text-[0.875rem] leading-[1.6] text-ink/75">
          {item.reasoning}
        </p>
      )}
    </li>
  );
}

export default function AppPage() {
  const [stage, setStage] = useState<Stage>("input");
  const [code, setCode] = useState(SAMPLE_COMPONENT);
  const [prediction, setPrediction] = useState("");
  const [open, setOpen] = useState<string[]>([]);

  const toggle = (id: string) =>
    setOpen((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );

  const allOpen = open.length === SAMPLE_CASES.length;

  return (
    <main className="relative min-h-dvh overflow-hidden pt-16">
      {/* Wireframe mesh, bled off the bottom exactly as the portal does. */}
      <img
        src="/app/bg.svg"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-0 w-full min-w-[1100px] opacity-70 select-none"
      />

      <div className="relative z-10 mx-auto w-full max-w-[46rem] px-6 pt-[7vh] pb-[16vh]">
        <p className="text-[0.8125rem] text-ink-muted">Testing123</p>
        <h1 className="mt-2 text-[clamp(1.5rem,2.4vw,2rem)] font-medium tracking-tight">
          {stage === "input"
            ? "Paste a component"
            : "What you should be testing"}
        </h1>

        {stage === "input" ? (
          <>
            <div className="mt-9">
              <label
                htmlFor="component"
                className="block text-[0.8125rem] text-ink-muted"
              >
                Component
              </label>
              <textarea
                id="component"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                spellCheck={false}
                rows={16}
                className="mt-2 w-full resize-y border border-hairline bg-white p-4 font-mono text-[0.8125rem] leading-[1.6] focus:border-ink focus:outline-none"
              />
              <div className="mt-2 flex items-center justify-between gap-4">
                <span className="text-[0.75rem] text-ink-muted">
                  Pre-filled with a sample. Edit it, or paste your own.
                </span>
                <span className="flex items-center gap-2 text-[0.75rem] text-ink-muted">
                  <button
                    type="button"
                    disabled
                    className="border border-hairline px-3 py-1.5 text-ink-muted opacity-60"
                  >
                    Upload files
                  </button>
                  <span className="tracking-[0.06em] text-red uppercase">
                    Coming Soon!
                  </span>
                </span>
              </div>
            </div>

            <div className="mt-8">
              <label
                htmlFor="prediction"
                className="block text-[0.8125rem] text-ink-muted"
              >
                What would you test? <span className="text-ink-muted">(optional)</span>
              </label>
              <textarea
                id="prediction"
                value={prediction}
                onChange={(e) => setPrediction(e.target.value)}
                rows={4}
                placeholder="Commit to a list before you see ours — the gap is the lesson."
                className="mt-2 w-full resize-y border border-hairline bg-white p-4 text-[0.875rem] leading-[1.6] placeholder:text-ink-muted focus:border-ink focus:outline-none"
              />
            </div>

            <button
              type="button"
              onClick={() => setStage("results")}
              data-cursor="link"
              className="mt-8 w-full bg-ink py-4 text-[0.9375rem] font-medium text-paper transition-opacity hover:opacity-90"
            >
              Generate test cases
            </button>

            <p className="mt-4 text-center text-[0.75rem] text-ink-muted">
              Demo build — results are pre-baked for one sample component.
            </p>
          </>
        ) : (
          <>
            {prediction.trim() && (
              <div className="mt-8 border border-hairline bg-white p-5">
                <p className="text-[0.75rem] tracking-[0.06em] text-ink-muted uppercase">
                  Your prediction
                </p>
                <p className="mt-2 text-[0.875rem] leading-[1.6] whitespace-pre-wrap">
                  {prediction}
                </p>
              </div>
            )}

            <div className="mt-8 flex items-baseline justify-between gap-4">
              <p className="text-[0.875rem] text-ink-muted">
                {SAMPLE_CASES.length} cases · reasoning hidden until you ask
              </p>
              <button
                type="button"
                data-cursor="link"
                onClick={() =>
                  setOpen(allOpen ? [] : SAMPLE_CASES.map((c) => c.id))
                }
                className="nav-link text-[0.8125rem]"
              >
                {allOpen ? "Hide all" : "Reveal all"}
              </button>
            </div>

            <ul className="mt-4 border-b border-hairline">
              {SAMPLE_CASES.map((c) => (
                <CaseRow
                  key={c.id}
                  item={c}
                  open={open.includes(c.id)}
                  onToggle={() => toggle(c.id)}
                />
              ))}
            </ul>

            <button
              type="button"
              data-cursor="link"
              onClick={() => {
                setStage("input");
                setOpen([]);
              }}
              className="mt-8 w-full border border-ink py-4 text-[0.9375rem] font-medium transition-colors hover:bg-ink hover:text-paper"
            >
              Start over
            </button>
          </>
        )}
      </div>
    </main>
  );
}
