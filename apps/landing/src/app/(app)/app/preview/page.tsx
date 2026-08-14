"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import { ACTION_BUTTON, CaseRow, CodeBlock } from "../case-list";
import { ExportPanel, ResultsActions } from "../results-actions";
import {
  CaseListSkeleton,
  CaseRowSkeleton,
  CodeBlockSkeleton,
} from "../skeletons";
import {
  ThinkingIndicator,
  READING,
  WRITING,
} from "@/components/thinking-indicator";
import { MarkSpinner } from "@/components/mark-spinner";
import { CodeEditor } from "@/components/code-editor";
import { ToastStack, useToasts } from "@/components/toast";
import type { TestCase } from "@/lib/ai/schema";
import { PREVIEW_CASES, PREVIEW_CODE } from "./sample";

/**
 * Gallery of every loading and result state, driven by fixtures and simulated
 * latency instead of the API.
 *
 * It exists because these states are the hardest part of the app to review: a
 * real run shows each of them once, for a few seconds, and costs a generation
 * against a free-tier quota. Here they can be replayed as often as you like.
 *
 * Reachable at /app/preview. Not linked from the app itself.
 */

const DELAY_MS = 2400;

function Section({
  title,
  note,
  children,
}: {
  title: string;
  note?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="border-t border-hairline pt-8">
      <h2 className="text-[0.75rem] tracking-[0.12em] text-ink-muted uppercase">
        {title}
      </h2>
      {note && (
        <p className="mt-2 max-w-[62ch] text-[0.8125rem] leading-[1.6] text-ink-muted">
          {note}
        </p>
      )}
      <div className="mt-5">{children}</div>
    </section>
  );
}

/** Labels one variant inside a section that shows several. */
function ActionState({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <p className="mb-3 text-[0.75rem] text-ink-muted">{label}</p>
      {children}
    </div>
  );
}

/**
 * A CaseRow wired to a fake reveal so the skeleton → code transition is real.
 * Every row in this gallery goes through here — a no-op onReveal would make the
 * button flip straight to the failure note and misrepresent the interaction.
 */
function LiveCaseRow({
  item,
  outcome = "success",
}: {
  item: TestCase;
  outcome?: "success" | "failure";
}) {
  const [code, setCode] = useState<string | undefined>(undefined);
  const [pending, setPending] = useState(false);

  const onReveal = useCallback(() => {
    setPending(true);
    setTimeout(() => {
      if (outcome === "success") setCode(PREVIEW_CODE);
      setPending(false);
    }, DELAY_MS);
  }, [outcome]);

  return (
    <CaseRow item={item} code={code} pending={pending} onReveal={onReveal} />
  );
}

export default function PreviewPage() {
  // Bumping this remounts the animated blocks so entry staggers replay without
  // a full page reload.
  const [run, setRun] = useState(0);
  const [draft, setDraft] = useState(PREVIEW_CODE);
  const { toasts, push, dismiss } = useToasts();

  return (
    <main className="relative min-h-dvh pt-16">
      <div className="relative z-10 mx-auto w-full max-w-[56rem] px-6 pt-[7vh] pb-[16vh]">
        <div className="flex items-baseline justify-between gap-4">
          <p className="text-[0.8125rem] text-ink-muted">Testing123</p>
          <Link
            href="/app"
            data-cursor="link"
            className="nav-link text-[0.8125rem] text-ink-muted transition-colors hover:text-ink"
          >
            ← Back to the app
          </Link>
        </div>

        <h1 className="mt-2 text-[clamp(1.5rem,2.4vw,2rem)] font-medium tracking-tight">
          Design system
        </h1>
        <p className="mt-3 max-w-[62ch] text-[0.875rem] leading-[1.6] text-ink/75">
          The pieces the app is built from and every state they reach — loaders,
          skeletons, syntax colours, buttons and toasts. Rendered from fixtures
          on a simulated {DELAY_MS / 1000}s delay, so nothing here spends a
          generation. Switch theme in the header to check both palettes, and
          turn on your system&rsquo;s reduced-motion setting to check the static
          fallbacks.
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            data-cursor="link"
            onClick={() => setRun((r) => r + 1)}
            className="border border-ink px-4 py-2 text-[0.8125rem] transition-colors hover:bg-ink hover:text-paper"
          >
            Replay animations
          </button>
        </div>

        <div className="mt-12 space-y-12">
          <Section
            title="1 · Generating — the full stage"
            note="Exactly what replaces the form after Generate is pressed. The elapsed timer runs from the moment the request goes out. Three rows, staggered in once — the block does not grow while you wait, which would move the page under you."
          >
            <div key={`gen-${run}`}>
              <ThinkingIndicator label="Generating test cases" showTimer />
              <p className="mt-3 text-[0.8125rem] text-ink-muted">
                Code comes later, only for the cases you ask to see.
              </p>
              <CaseListSkeleton />
            </div>
          </Section>

          <Section
            title="2 · Typewriter — reading phrases"
            note="Describes the kind of work, never progress through it. With no streaming signal, a percentage or step counter would be invented."
          >
            <div key={`read-${run}`} className="border border-hairline bg-surface p-6">
              <ThinkingIndicator phrases={READING} label="Reading" showTimer />
            </div>
          </Section>

          <Section
            title="3 · Typewriter — writing phrases"
            note="Shown in the actions row while Reveal all tests is in flight. No timer here — the row is cramped and each body is quick."
          >
            <div key={`write-${run}`} className="border border-hairline bg-surface p-6">
              <ThinkingIndicator phrases={WRITING} label="Writing" />
            </div>
          </Section>

          <Section
            title="4 · Spinner alone"
            note="Ported from better-md-preview. Pure SMIL, so it keeps turning even while the main thread is parsing a large response."
          >
            <div key={`spin-${run}`} className="flex items-center gap-8 border border-hairline bg-surface p-6">
              <MarkSpinner className="size-5 text-red" />
              <MarkSpinner className="size-8 text-ink" />
              <MarkSpinner className="size-12 text-ink-muted" />
            </div>
          </Section>

          <Section
            title="5 · Case row skeleton"
            note="Geometry mirrors the real row so the swap to content does not shift the page."
          >
            <ul key={`rows-${run}`} className="border-b border-hairline">
              {[0, 1, 2].map((i) => (
                <CaseRowSkeleton key={i} step={i} />
              ))}
            </ul>
          </Section>

          <Section
            title="6 · Code block skeleton"
            note="Fills the frame while a single test body is written."
          >
            <div key={`cbs-${run}`}>
              <CodeBlockSkeleton />
            </div>
          </Section>

          <Section
            title="7 · Reveal — success"
            note="Click Reveal the test. The frame opens immediately, holds a skeleton, then swaps to highlighted code. This is the transition to judge."
          >
            <ul key={`ok-${run}`} className="border-b border-hairline">
              <LiveCaseRow item={PREVIEW_CASES[0]!} />
            </ul>
          </Section>

          <Section
            title="8 · Reveal — failure"
            note="Same click, but the request fails. The frame must not sit on a skeleton forever."
          >
            <ul key={`fail-${run}`} className="border-b border-hairline">
              <LiveCaseRow item={PREVIEW_CASES[1]!} outcome="failure" />
            </ul>
          </Section>

          <Section
            title="9 · Syntax colours"
            note="Comments, strings, template literals, keywords, arrows, JSX tags and attributes, numbers, booleans and class names — every token type the theme maps. Switch themes to check both palettes."
          >
            <CodeBlock code={PREVIEW_CODE} name="QuantityStepper.test.tsx" />
          </Section>

          <Section
            title="10 · Case with a declared mock"
            note="An external boundary renders muted; an internal one renders in red, because an internal mock is a claim the reader should be sceptical of."
          >
            <ul key={`mocks-${run}`} className="border-b border-hairline">
              <LiveCaseRow item={PREVIEW_CASES[2]!} />
              <LiveCaseRow
                item={{
                  ...PREVIEW_CASES[2]!,
                  id: "internal-example",
                  title: "renders the profile card (internal mock, for contrast)",
                  mocks: [
                    {
                      target: "./UserCard",
                      boundary: "internal",
                      justification:
                        "Illustrative only — this is the shape the prompt is built to prevent.",
                    },
                  ],
                }}
              />
            </ul>
          </Section>

          <Section
            title="11 · Editor — highlighted textarea"
            note="A highlighted <pre> behind a transparent-text textarea. Type, select, scroll and resize: the two layers must stay in exact register. Long lines scroll horizontally rather than wrapping, matching the read-only block. Same theme as section 9, so editor and output speak the same language."
          >
            <CodeEditor value={draft} onChange={setDraft} rows={14} />
            <p className="mt-2 text-right text-[0.75rem] text-ink-muted">
              {draft.length.toLocaleString()} characters
            </p>
          </Section>

          <Section
            title="12 · Results actions — the call to action row"
            note="The real ResultsActions component, not a copy of it, across every state it reaches. Reveal all tests carries the emphasis; the rest are secondaries. Everything is live — toggling here does what it does in the app."
          >
            <div className="space-y-8">
              <ActionState label="Nothing revealed yet — the common first view">
                <ResultsActions
                  caseCount={7}
                  revealedCount={0}
                  pendingCount={0}
                  allRevealed={false}
                  showSuite={false}
                  showExport={false}
                  suiteText=""
                  onRevealAll={() => {}}
                  onToggleSuite={() => {}}
                  onToggleExport={() => {}}
                />
              </ActionState>

              <ActionState label="Some revealed — everything enabled">
                <ResultsActions
                  caseCount={7}
                  revealedCount={3}
                  pendingCount={0}
                  allRevealed={false}
                  showSuite={false}
                  showExport={false}
                  suiteText={PREVIEW_CODE}
                  onRevealAll={() => {}}
                  onToggleSuite={() => {}}
                  onToggleExport={() => {}}
                />
              </ActionState>

              <ActionState label="Writing — indicator replaces the primary">
                <ResultsActions
                  caseCount={7}
                  revealedCount={1}
                  pendingCount={6}
                  allRevealed={false}
                  showSuite={false}
                  showExport={false}
                  suiteText={PREVIEW_CODE}
                  onRevealAll={() => {}}
                  onToggleSuite={() => {}}
                  onToggleExport={() => {}}
                />
              </ActionState>

              <ActionState label="All revealed — the primary drops out, panels open">
                <ResultsActions
                  caseCount={7}
                  revealedCount={7}
                  pendingCount={0}
                  allRevealed
                  showSuite
                  showExport
                  suiteText={PREVIEW_CODE}
                  onRevealAll={() => {}}
                  onToggleSuite={() => {}}
                  onToggleExport={() => {}}
                />
              </ActionState>
            </div>
          </Section>

          <Section
            title="13 · Export panel"
            note="Opened by Export above. The notes file is always available — the reasoning is worth keeping with no code revealed — while the runnable suite needs at least one test and says so rather than just greying out."
          >
            <div className="space-y-8">
              <ActionState label="Nothing revealed — suite disabled">
                <ExportPanel
                  stem="QuantityStepper"
                  caseCount={7}
                  revealedCount={0}
                  runner="vitest"
                  onExportNotes={() => push("success", "QuantityStepper.notes.md downloaded", "All 7 cases with their reasoning.")}
                  onExportSuite={() => {}}
                />
              </ActionState>

              <ActionState label="Partially revealed — Jest">
                <ExportPanel
                  stem="QuantityStepper"
                  caseCount={7}
                  revealedCount={3}
                  runner="jest"
                  onExportNotes={() => push("success", "QuantityStepper.notes.md downloaded", "All 7 cases with their reasoning.")}
                  onExportSuite={() => push("success", "QuantityStepper.test.tsx downloaded", "3 of 7 tests — reveal the rest to include them.")}
                />
              </ActionState>
            </div>
          </Section>

          <Section
            title="14 · Other buttons, for hierarchy"
            note="Every other action in the app, side by side. Generate is the only solid fill; everything else is outlined, with border-ink for emphasis and border-hairline for secondaries."
          >
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                className="bg-ink px-5 py-3 text-[0.9375rem] font-medium text-paper transition-opacity hover:opacity-90"
              >
                Generate test cases
              </button>
              <button
                type="button"
                disabled
                className="bg-ink px-5 py-3 text-[0.9375rem] font-medium text-paper opacity-40"
              >
                Generate (disabled)
              </button>
              <button
                type="button"
                className="border border-ink px-5 py-3 text-[0.9375rem] font-medium transition-colors hover:bg-ink hover:text-paper"
              >
                Start over
              </button>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-2">
              <button
                type="button"
                className="border border-ink bg-ink px-4 py-2 text-[0.8125rem] text-paper"
              >
                Vitest
              </button>
              <button
                type="button"
                className="border border-hairline px-4 py-2 text-[0.8125rem] text-ink transition-colors hover:border-ink"
              >
                Jest
              </button>
              <span className="self-center text-[0.75rem] text-ink-muted">
                with Testing Library
              </span>
              <button type="button" className={`${ACTION_BUTTON} ml-4`}>
                Upload files
              </button>
            </div>
          </Section>

          <Section
            title="15 · Toasts — the only status surface"
            note="The inline error banner is gone; everything routes here. Success clears after 6.5s, warnings after 9s, and errors stay until dismissed — which is what lets a toast replace a banner, since 'wait a few minutes' has to still be readable when you look back. Hover holds any of them open. They stack to three, and pushing an identical title replaces the live one instead of piling up."
          >
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                data-cursor="link"
                onClick={() =>
                  push(
                    "success",
                    "7 tests written",
                    "Open any case to read one, or use Show full suite for the whole file.",
                  )
                }
                className="border border-ink px-3.5 py-2 text-[0.8125rem] transition-colors hover:bg-ink hover:text-paper"
              >
                Success
              </button>
              <button
                type="button"
                data-cursor="link"
                onClick={() =>
                  push(
                    "warning",
                    "2 generations left this hour",
                    "This demo runs on a free API tier. The window resets an hour after your first request.",
                  )
                }
                className={ACTION_BUTTON}
              >
                Warning — low quota
              </button>
              <button
                type="button"
                data-cursor="link"
                onClick={() =>
                  push(
                    "warning",
                    "5 of 7 tests written",
                    "The rest came back unusable. Reveal them individually to retry.",
                  )
                }
                className={ACTION_BUTTON}
              >
                Warning — partial
              </button>
              <button
                type="button"
                data-cursor="link"
                onClick={() =>
                  push(
                    "error",
                    "Could not generate cases",
                    "The provider's free-tier quota is exhausted. It resets on their schedule — wait a few minutes, or check your usage in Google AI Studio.",
                  )
                }
                className={ACTION_BUTTON}
              >
                Error — persists
              </button>
              <button
                type="button"
                data-cursor="link"
                onClick={() => {
                  push("success", "4 tests written", "Open any case to read one.");
                  push("warning", "1 generation left this hour");
                  push("error", "Could not write that test", "Try again.");
                }}
                className={ACTION_BUTTON}
              >
                All three at once
              </button>
            </div>
          </Section>
        </div>
      </div>

      <ToastStack toasts={toasts} onDismiss={dismiss} />
    </main>
  );
}
