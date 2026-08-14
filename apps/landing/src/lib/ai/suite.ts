/**
 * Assembles revealed test bodies into a file you can paste into a project.
 *
 * The model returns bare `it(...)` blocks — imports and the `describe` wrapper
 * are built here so they stay consistent across cases and correct for the chosen
 * runner, rather than being re-derived (and re-varied) on every generation.
 */

import type { Runner, TestCase } from "./schema";

const IMPORTS: Record<Runner, string[]> = {
  vitest: [
    `import { render, screen, within } from "@testing-library/react";`,
    `import userEvent from "@testing-library/user-event";`,
    `import { describe, it, expect, vi } from "vitest";`,
  ],
  jest: [
    `import { render, screen, within } from "@testing-library/react";`,
    `import userEvent from "@testing-library/user-event";`,
    `import { describe, it, expect, jest } from "@jest/globals";`,
  ],
};

function indent(block: string) {
  return block.replace(/^(?=.)/gm, "  ");
}

/**
 * `subject` names the describe block. Falls back to a generic label when the
 * pasted source has no obvious exported name.
 */
export function subjectName(code: string): string {
  const match =
    code.match(/export\s+(?:default\s+)?(?:function|class)\s+([A-Za-z_$][\w$]*)/) ??
    code.match(/export\s+const\s+([A-Za-z_$][\w$]*)/) ??
    code.match(/(?:function|class)\s+([A-Za-z_$][\w$]*)/);
  return match?.[1] ?? "the component";
}

export function assembleSuite(args: {
  runner: Runner;
  subject: string;
  /** Only the cases whose code has been revealed, in display order. */
  cases: Array<{ testCase: TestCase; code: string }>;
}): string {
  const bodies = args.cases.map(({ testCase, code }) =>
    indent([`// ${testCase.kind}: ${testCase.catches}`, code].join("\n")),
  );

  return [
    ...IMPORTS[args.runner],
    "",
    `describe("${args.subject}", () => {`,
    bodies.join("\n\n"),
    "});",
    "",
  ].join("\n");
}
