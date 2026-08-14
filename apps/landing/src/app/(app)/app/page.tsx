"use client";

import { useMemo, useRef, useState } from "react";
import { SAMPLE_COMPONENT } from "./sample-run";
import { CaseRow, CodeBlock } from "./case-list";
import { ExportPanel, ResultsActions } from "./results-actions";
import { CaseListSkeleton } from "./skeletons";
import { ThinkingIndicator, WRITING } from "@/components/thinking-indicator";
import { ToastStack, useToasts } from "@/components/toast";
import { RUNNER_CHOICES } from "@/lib/libraries";
import { assembleSuite, subjectName } from "@/lib/ai/suite";
import { downloadText, fileStem, toMarkdown } from "@/lib/ai/export";
import { ACCEPT_ATTR, filesFromDrop, readSourceFiles } from "@/lib/read-files";
import { CodeEditor, HIGHLIGHT_LIMIT } from "@/components/code-editor";
import {
  MAX_INPUT_CHARS,
  MAX_PREDICTION_CHARS,
  type GenerateResult,
  type Runner,
  type TestCase,
} from "@/lib/ai/schema";

type Stage = "input" | "loading" | "results";

/** Requests left in the caller's window, when the route reported it. */
type Posted<T> = { data: T; remaining: number | null };

async function postJson<T>(url: string, body: unknown): Promise<Posted<T>> {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  const payload = await res.json().catch(() => null);

  if (!res.ok) {
    throw new Error(
      (payload as { error?: string } | null)?.error ??
        `Request failed (${res.status}).`,
    );
  }

  const header = res.headers.get("X-RateLimit-Remaining");
  return {
    data: payload as T,
    remaining: header === null ? null : Number(header),
  };
}

/** Free-tier budget is small enough that running it down should be visible. */
const LOW_QUOTA = 2;

export default function AppPage() {
  const [stage, setStage] = useState<Stage>("input");
  const [code, setCode] = useState(SAMPLE_COMPONENT);
  const [prediction, setPrediction] = useState("");
  const [runner, setRunner] = useState<Runner>("vitest");

  const [result, setResult] = useState<GenerateResult | null>(null);
  const [revealed, setRevealed] = useState<Record<string, string>>({});
  const [pending, setPending] = useState<string[]>([]);
  const [showSuite, setShowSuite] = useState(false);
  const [showExport, setShowExport] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [loadedFiles, setLoadedFiles] = useState<string[]>([]);
  const fileInput = useRef<HTMLInputElement>(null);
  const { toasts, push, dismiss, clear } = useToasts();

  const cases = result?.cases ?? [];
  const overLimit = code.length > MAX_INPUT_CHARS;
  const revealedCount = Object.keys(revealed).length;
  const allRevealed = cases.length > 0 && revealedCount === cases.length;

  const suite = useMemo(() => {
    const ready = cases.flatMap((c) =>
      revealed[c.id] ? [{ testCase: c, code: revealed[c.id]! }] : [],
    );
    if (ready.length === 0) return "";
    return assembleSuite({ runner, subject: subjectName(code), cases: ready });
  }, [cases, revealed, runner, code]);

  async function ingestFiles(files: File[]) {
    if (files.length === 0) return;

    const { text, accepted, rejected, oversized } = await readSourceFiles(files);

    if (rejected.length) {
      push(
        "warning",
        `Skipped ${rejected.length} file${rejected.length === 1 ? "" : "s"}`,
        `${rejected.join(", ")} — only .ts, .tsx, .js, .jsx, .mjs and .cjs are read.`,
      );
    }
    if (oversized.length) {
      push("warning", "Some files were too large to read", oversized.join(", "));
    }

    if (accepted.length === 0) {
      if (!rejected.length && !oversized.length) {
        push("error", "Nothing to load", "No source files were found in that drop.");
      }
      return;
    }

    setCode(text);
    setLoadedFiles(accepted);

    // Loaded regardless of length, so it can be trimmed in place rather than
    // silently refused — but the counter and Generate stay honest about it.
    if (text.length > MAX_INPUT_CHARS) {
      push(
        "warning",
        `Loaded ${accepted.length} file${accepted.length === 1 ? "" : "s"}, over the limit`,
        `${text.length.toLocaleString()} characters against a ${MAX_INPUT_CHARS.toLocaleString()} limit. Trim it before generating.`,
      );
      return;
    }

    push(
      "success",
      `Loaded ${accepted.length} file${accepted.length === 1 ? "" : "s"}`,
      accepted.length > 1
        ? `${accepted.join(", ")} — the first is the subject, the rest are treated as its collaborators.`
        : accepted[0],
    );
  }

  /** Surfaced once per request rather than as a persistent meter. */
  function warnIfLow(remaining: number | null, what: string) {
    if (remaining === null || remaining > LOW_QUOTA) return;
    push(
      "warning",
      remaining === 0
        ? `That was your last ${what} this hour`
        : `${remaining} ${what}${remaining === 1 ? "" : "s"} left this hour`,
      "This demo runs on a free API tier. The window resets an hour after your first request.",
    );
  }

  async function generate() {
    setStage("loading");
    clear();
    setResult(null);
    setRevealed({});
    setShowSuite(false);
    setShowExport(false);

    try {
      const { data, remaining } = await postJson<GenerateResult>(
        "/api/generate",
        { code, prediction, runner },
      );
      setResult(data);
      setStage("results");
      warnIfLow(remaining, "generation");
    } catch (e) {
      push(
        "error",
        "Could not generate cases",
        e instanceof Error ? e.message : "Something went wrong.",
      );
      setStage("input");
    }
  }

  async function reveal(targets: TestCase[]) {
    const ids = targets.map((c) => c.id);
    // A bulk reveal leaves every row collapsed, so without an explicit signal a
    // successful call is indistinguishable from nothing happening.
    const bulk = targets.length > 1;
    setPending((p) => [...p, ...ids]);

    try {
      const { data, remaining } = await postJson<{
        tests: { caseId: string; code: string }[];
      }>("/api/reveal", { code, runner, cases: targets });

      setRevealed((r) => {
        const next = { ...r };
        for (const t of data.tests) next[t.caseId] = t.code;
        return next;
      });

      const n = data.tests.length;

      if (n < targets.length) {
        // The route drops any test whose caseId doesn't match one we asked for,
        // so a short response means some cases came back unusable.
        push(
          "warning",
          `${n} of ${targets.length} tests written`,
          "The rest came back unusable. Reveal them individually to retry.",
        );
      } else if (bulk) {
        push(
          "success",
          `${n} test${n === 1 ? "" : "s"} written`,
          "Open any case to read one, or use Show full suite for the whole file.",
        );
      }

      warnIfLow(remaining, "reveal");
    } catch (e) {
      const message =
        e instanceof Error ? e.message : "Could not write that test.";
      // Toast rather than the inline banner: this is triggered from the results
      // list, where the user is usually scrolled well past the top of the page.
      push("error", bulk ? "Could not write the tests" : "Could not write that test", message);
    } finally {
      setPending((p) => p.filter((id) => !ids.includes(id)));
    }
  }

  function startOver() {
    setStage("input");
    setResult(null);
    setRevealed({});
    setShowSuite(false);
    setShowExport(false);
    clear();
  }

  function exportSuite() {
    const stem = fileStem(subjectName(code));
    downloadText(`${stem}.test.tsx`, suite, "text/plain");
    push(
      "success",
      `${stem}.test.tsx downloaded`,
      `${revealedCount} of ${cases.length} tests — reveal the rest to include them.`,
    );
  }

  function exportNotes() {
    if (!result) return;
    const subject = subjectName(code);
    const stem = fileStem(subject);
    downloadText(
      `${stem}.notes.md`,
      toMarkdown({ subject, runner, result, prediction, revealed }),
      "text/markdown",
    );
    push(
      "success",
      `${stem}.notes.md downloaded`,
      `All ${cases.length} cases with their reasoning.`,
      {
        href: "https://better-markdown-lyart.vercel.app/",
        label: "View it in Better Markdown",
      },
    );
  }

  return (
    <main className="relative min-h-dvh pt-16">
      <div className="relative z-10 mx-auto w-full max-w-[56rem] px-6 pt-[7vh] pb-[16vh]">
        <div className="flex items-baseline justify-between gap-4">
          <p className="text-[0.8125rem] text-ink-muted">Testing123</p>
          {stage === "results" && (
            <button
              type="button"
              data-cursor="link"
              onClick={startOver}
              className="nav-link text-[0.8125rem] text-ink-muted transition-colors hover:text-ink"
            >
              ← Back to the editor
            </button>
          )}
        </div>
        <h1 className="mt-2 text-[clamp(1.5rem,2.4vw,2rem)] font-medium tracking-tight">
          {stage === "results"
            ? "What you should be testing"
            : "Paste a component"}
        </h1>

        {stage === "loading" && (
          <>
            <div className="mt-9">
              <ThinkingIndicator label="Generating test cases" showTimer />
              <p className="mt-3 text-[0.8125rem] text-ink-muted">
                Code comes later, only for the cases you ask to see.
              </p>
            </div>
            <CaseListSkeleton />
          </>
        )}

        {stage === "input" && (
          <>
            <div className="mt-9">
              <label
                htmlFor="component"
                className="block text-[0.8125rem] text-ink-muted"
              >
                Component
              </label>
              {/* Drop target wraps the field so the whole area accepts files,
                  not just a button. dragenter/leave fire per child element, so
                  the highlight is keyed off the wrapper's own boundary. */}
              <div
                className="relative mt-2"
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragging(true);
                }}
                onDragLeave={(e) => {
                  if (!e.currentTarget.contains(e.relatedTarget as Node)) {
                    setDragging(false);
                  }
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragging(false);
                  void ingestFiles(filesFromDrop(e.dataTransfer));
                }}
              >
                <CodeEditor
                  id="component"
                  value={code}
                  dragging={dragging}
                  onChange={(next) => {
                    setCode(next);
                    setLoadedFiles([]);
                  }}
                />
                {dragging && (
                  <div className="pointer-events-none absolute inset-0 grid place-items-center bg-paper/85">
                    <p className="text-[0.875rem] text-ink">
                      Drop source files to load them
                    </p>
                  </div>
                )}
              </div>

              <input
                ref={fileInput}
                type="file"
                multiple
                accept={ACCEPT_ATTR}
                className="sr-only"
                onChange={(e) => {
                  void ingestFiles(Array.from(e.target.files ?? []));
                  // Cleared so re-picking the same file fires change again.
                  e.target.value = "";
                }}
              />

              <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
                <span className="text-[0.75rem] leading-[1.5] text-ink-muted">
                  {loadedFiles.length > 0
                    ? `Loaded ${loadedFiles.join(", ")}.`
                    : "Pre-filled with a sample. Edit it, paste your own, or drop files in."}
                </span>
                <button
                  type="button"
                  data-cursor="link"
                  onClick={() => fileInput.current?.click()}
                  className="border border-hairline px-3.5 py-2 text-[0.8125rem] text-ink transition-colors hover:border-ink"
                >
                  Upload files
                </button>
              </div>
              <p
                className={`mt-2 text-right text-[0.75rem] ${
                  overLimit ? "text-red" : "text-ink-muted"
                }`}
              >
                {code.length > HIGHLIGHT_LIMIT && (
                  <span className="mr-3 text-ink-muted">
                    Highlighting paused above{" "}
                    {HIGHLIGHT_LIMIT.toLocaleString()} characters
                  </span>
                )}
                {code.length.toLocaleString()} /{" "}
                {MAX_INPUT_CHARS.toLocaleString()} characters
              </p>
            </div>

            <div className="mt-8">
              <label
                htmlFor="prediction"
                className="block text-[0.8125rem] text-ink-muted"
              >
                What would you test?{" "}
                <span className="text-ink-muted">(optional)</span>
              </label>
              <textarea
                id="prediction"
                value={prediction}
                onChange={(e) =>
                  setPrediction(e.target.value.slice(0, MAX_PREDICTION_CHARS))
                }
                rows={4}
                placeholder="What would you test"
                className="mt-2 w-full resize-y border border-hairline bg-surface p-4 text-[0.875rem] leading-[1.6] placeholder:text-ink-muted focus:border-ink focus:outline-none"
              />
              <p className="mt-2 text-[0.75rem] text-ink-muted">
                Commit first and your prediction gets checked against the cases.
              </p>
            </div>

            <fieldset className="mt-8">
              <legend className="text-[0.8125rem] text-ink-muted">
                Test runner
              </legend>
              <div className="mt-2 flex flex-wrap gap-2">
                {RUNNER_CHOICES.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    data-cursor="link"
                    aria-pressed={runner === r.id}
                    onClick={() => setRunner(r.id)}
                    className={`border px-4 py-2 text-[0.8125rem] transition-colors ${
                      runner === r.id
                        ? "border-ink bg-ink text-paper"
                        : "border-hairline text-ink hover:border-ink"
                    }`}
                  >
                    {r.name}
                  </button>
                ))}
                <span className="self-center text-[0.75rem] text-ink-muted">
                  with Testing Library
                </span>
              </div>
            </fieldset>

            <button
              type="button"
              onClick={generate}
              disabled={overLimit || code.trim().length === 0}
              data-cursor="link"
              className="mt-8 w-full bg-ink py-4 text-[0.9375rem] font-medium text-paper transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Generate test cases
            </button>

            <p className="mt-4 text-center text-[0.75rem] leading-[1.6] text-ink-muted">
              Runs on a free model tier, where submitted input may be used to
              improve the provider&rsquo;s models. Don&rsquo;t paste anything
              confidential.
            </p>
          </>
        )}

        {stage === "results" && result && (
          <>
            {result.review && (
              <div className="mt-8 border border-hairline bg-surface p-5">
                <p className="text-[0.75rem] tracking-[0.06em] text-ink-muted uppercase">
                  Your prediction
                </p>
                <p className="mt-2 text-[0.875rem] leading-[1.6] whitespace-pre-wrap">
                  {prediction}
                </p>

                <dl className="mt-5 space-y-3 border-t border-hairline pt-4 text-[0.8125rem] leading-[1.6]">
                  <div>
                    <dt className="tracking-[0.06em] text-ink uppercase">
                      Anticipated {result.review.anticipated.length} of{" "}
                      {cases.length}
                    </dt>
                    <dd className="mt-1 text-ink-muted">
                      {result.review.anticipated.length === 0
                        ? "None of the cases below."
                        : cases
                            .filter((c) =>
                              result.review!.anticipated.includes(c.id),
                            )
                            .map((c) => c.title)
                            .join(" · ")}
                    </dd>
                  </div>

                  {result.review.missed.length > 0 && (
                    <div>
                      <dt className="tracking-[0.06em] text-red uppercase">
                        Missed {result.review.missed.length}
                      </dt>
                      <dd className="mt-1 text-ink-muted">
                        {cases
                          .filter((c) => result.review!.missed.includes(c.id))
                          .map((c) => c.title)
                          .join(" · ")}
                      </dd>
                    </div>
                  )}

                  {result.review.uncovered.length > 0 && (
                    <div>
                      <dt className="tracking-[0.06em] text-ink uppercase">
                        You raised, not covered here
                      </dt>
                      <dd className="mt-1 space-y-1 text-ink-muted">
                        {result.review.uncovered.map((note) => (
                          <p key={note}>{note}</p>
                        ))}
                      </dd>
                    </div>
                  )}
                </dl>
              </div>
            )}

            <div className="mt-8">
              <ResultsActions
                caseCount={cases.length}
                revealedCount={revealedCount}
                pendingCount={pending.length}
                allRevealed={allRevealed}
                showSuite={showSuite}
                showExport={showExport}
                suiteText={suite}
                onRevealAll={() =>
                  reveal(cases.filter((c) => !revealed[c.id]))
                }
                onToggleSuite={() => setShowSuite((v) => !v)}
                onToggleExport={() => setShowExport((v) => !v)}
              />
            </div>

            {/* An inline panel rather than a floating menu: there is room for it,
                and each format can say what it actually contains — which matters
                because the notes are useful with no code revealed and the suite
                is not. */}
            {showExport && (
              <div className="mt-5">
                <ExportPanel
                  stem={fileStem(subjectName(code))}
                  caseCount={cases.length}
                  revealedCount={revealedCount}
                  runner={runner}
                  onExportNotes={exportNotes}
                  onExportSuite={exportSuite}
                />
              </div>
            )}

            {showSuite && suite && (
              <div className="mt-5">
                <CodeBlock
                  code={suite}
                  name={`${subjectName(code)}.test.tsx`}
                />
                {!allRevealed && (
                  <p className="mt-2 text-[0.75rem] text-ink-muted">
                    Contains the {revealedCount} test
                    {revealedCount === 1 ? "" : "s"} revealed so far.
                  </p>
                )}
              </div>
            )}

            <ul className="mt-2 border-b border-hairline">
              {cases.map((c) => (
                <CaseRow
                  key={c.id}
                  item={c}
                  code={revealed[c.id]}
                  pending={pending.includes(c.id)}
                  onReveal={() => reveal([c])}
                />
              ))}
            </ul>

            <button
              type="button"
              data-cursor="link"
              onClick={startOver}
              className="mt-8 w-full border border-ink py-4 text-[0.9375rem] font-medium transition-colors hover:bg-ink hover:text-paper"
            >
              Start over
            </button>
          </>
        )}
      </div>

      <ToastStack toasts={toasts} onDismiss={dismiss} />
    </main>
  );
}
