"use client";

import { useState } from "react";
import { SAMPLE_CASES, SAMPLE_COMPONENT, SAMPLE_SUITE } from "./sample-run";
import { CaseRow, CodeBlock, CopyButton } from "./case-list";


type Stage = "input" | "results";

export default function AppPage() {
  const [stage, setStage] = useState<Stage>("input");
  const [code, setCode] = useState(SAMPLE_COMPONENT);
  const [prediction, setPrediction] = useState("");
  const [showSuite, setShowSuite] = useState(false);

  return (
    <main className="relative min-h-dvh pt-16">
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

            <div className="mt-8 flex flex-wrap items-baseline justify-between gap-4">
              <p className="text-[0.875rem] text-ink-muted">
                {SAMPLE_CASES.length} cases · reasoning shown, code on request
              </p>
              <span className="flex items-center gap-5">
                <button
                  type="button"
                  data-cursor="link"
                  onClick={() => setShowSuite((v) => !v)}
                  className="nav-link text-[0.8125rem]"
                >
                  {showSuite ? "Hide full suite" : "Show full suite"}
                </button>
                <CopyButton text={SAMPLE_SUITE} label="Copy all" />
              </span>
            </div>

            {showSuite && (
              <div className="mt-5">
                <CodeBlock code={SAMPLE_SUITE} name="QuantityStepper.test.tsx" />
              </div>
            )}

            <ul className="mt-2 border-b border-hairline">
              {SAMPLE_CASES.map((c) => (
                <CaseRow key={c.id} item={c} />
              ))}
            </ul>

            <button
              type="button"
              data-cursor="link"
              onClick={() => {
                setStage("input");
                setShowSuite(false);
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
