"use client";

import { ACTION_BUTTON, CopyButton } from "./case-list";
import { ThinkingIndicator, WRITING } from "@/components/thinking-indicator";
import type { Runner } from "@/lib/ai/schema";

/**
 * The results-page action row and its export panel.
 *
 * Extracted from page.tsx so /app/preview can render the real components with
 * fixture props instead of a hand-copied lookalike. A gallery that duplicates
 * markup stops telling the truth the first time either copy changes, which is
 * exactly when you would be relying on it.
 */

export function ResultsActions({
  caseCount,
  revealedCount,
  pendingCount,
  allRevealed,
  showSuite,
  showExport,
  suiteText,
  onRevealAll,
  onToggleSuite,
  onToggleExport,
}: {
  caseCount: number;
  revealedCount: number;
  pendingCount: number;
  allRevealed: boolean;
  showSuite: boolean;
  showExport: boolean;
  suiteText: string;
  onRevealAll: () => void;
  onToggleSuite: () => void;
  onToggleExport: () => void;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
      <p className="text-[0.875rem] text-ink-muted">
        {caseCount} cases · reasoning shown, code on request
      </p>
      <span className="flex flex-wrap items-center gap-2">
        {pendingCount > 1 ? (
          <ThinkingIndicator phrases={WRITING} label="Writing the tests" />
        ) : (
          !allRevealed && (
            <button
              type="button"
              data-cursor="link"
              disabled={pendingCount > 0}
              onClick={onRevealAll}
              // Emphasised: the action the page pushes you toward once you have
              // read the reasoning.
              className="border border-ink px-3.5 py-2 text-[0.8125rem] text-ink transition-colors hover:bg-ink hover:text-paper disabled:cursor-wait disabled:opacity-60 disabled:hover:bg-transparent disabled:hover:text-ink"
            >
              Reveal all tests
            </button>
          )
        )}
        <button
          type="button"
          data-cursor="link"
          disabled={revealedCount === 0}
          onClick={onToggleSuite}
          className={ACTION_BUTTON}
        >
          {showSuite ? "Hide full suite" : "Show full suite"}
        </button>
        <CopyButton
          text={suiteText}
          label="Copy all"
          variant="button"
          disabled={revealedCount === 0}
        />
        <button
          type="button"
          data-cursor="link"
          aria-expanded={showExport}
          onClick={onToggleExport}
          className={ACTION_BUTTON}
        >
          {showExport ? "Hide export" : "Export"}
        </button>
      </span>
    </div>
  );
}

function ExportRow({
  filename,
  description,
  disabled = false,
  last = false,
  onClick,
}: {
  filename: string;
  description: string;
  disabled?: boolean;
  last?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      data-cursor="link"
      disabled={disabled}
      onClick={onClick}
      className={`flex w-full items-baseline justify-between gap-4 p-4 text-left transition-colors hover:bg-concrete/30 disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:bg-transparent ${
        last ? "" : "border-b border-hairline"
      }`}
    >
      <span className="min-w-0">
        <span className="block font-mono text-[0.8125rem] text-ink">
          {filename}
        </span>
        <span className="mt-1 block text-[0.8125rem] leading-[1.5] text-ink-muted">
          {description}
        </span>
      </span>
      <span className="shrink-0 text-[0.75rem] tracking-[0.06em] text-ink-muted uppercase">
        Download
      </span>
    </button>
  );
}

export function ExportPanel({
  stem,
  caseCount,
  revealedCount,
  runner,
  onExportNotes,
  onExportSuite,
}: {
  stem: string;
  caseCount: number;
  revealedCount: number;
  runner: Runner;
  onExportNotes: () => void;
  onExportSuite: () => void;
}) {
  return (
    <div className="border border-hairline bg-surface">
      <ExportRow
        filename={`${stem}.notes.md`}
        description={
          `All ${caseCount} cases with the reasoning, what each one catches, and any mocks` +
          (revealedCount > 0
            ? ` — plus the ${revealedCount} test${revealedCount === 1 ? "" : "s"} you have revealed.`
            : ".")
        }
        onClick={onExportNotes}
      />
      <ExportRow
        last
        filename={`${stem}.test.tsx`}
        disabled={revealedCount === 0}
        description={
          revealedCount === 0
            ? "Reveal at least one test to export a runnable file."
            : `Runnable ${runner === "vitest" ? "Vitest" : "Jest"} file with the ${revealedCount} test${revealedCount === 1 ? "" : "s"} revealed so far.`
        }
        onClick={onExportSuite}
      />
    </div>
  );
}
