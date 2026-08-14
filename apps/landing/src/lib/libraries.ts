/**
 * The testing libraries the product names. Rendered in two places — on the
 * arc's cards and in the footer marquee — so they live here rather than being
 * typed out twice and drifting.
 *
 * The marquee renders this list twice for its seamless loop, and the arc cycles
 * it across 16 slots, so changing the count is safe; changing it to an odd
 * rendering pattern is not.
 *
 * `v1: false` marks a real testing tool we don't generate for yet. Those render
 * with an asterisk, explained by the footnote under the footer marquee — keep
 * the two in sync. Tools that aren't test runners at all (Storybook, MSW) don't
 * belong in this list: "switch libraries" means the same cases in a different
 * runner's syntax, which neither of those has.
 */
export type Library = {
  name: string;
  /** Does v1 actually generate test code for this? */
  v1: boolean;
  /**
   * `runner` entries are the ones the app offers as an output target. The app's
   * picker derives from this list rather than keeping its own, so what the site
   * advertises and what the generator can produce cannot drift apart.
   */
  role: "runner" | "dom" | "e2e";
  /**
   * Present on runners only: the value sent to the API. Structurally identical
   * to `Runner` in lib/ai/schema.ts, kept as a literal here so this list has no
   * dependency on the AI layer.
   */
  id?: "vitest" | "jest";
};

export const LIBRARIES: Library[] = [
  { name: "Vitest", v1: true, role: "runner", id: "vitest" },
  { name: "Jest", v1: true, role: "runner", id: "jest" },
  { name: "Testing Library", v1: true, role: "dom" },
  { name: "Playwright", v1: false, role: "e2e" },
  { name: "Cypress", v1: false, role: "e2e" },
];

/** The output targets offered in the app. Vitest and Jest, in that order. */
export const RUNNER_CHOICES = LIBRARIES.flatMap((l) =>
  l.v1 && l.role === "runner" && l.id ? [{ id: l.id, name: l.name }] : [],
);

/** Display name, asterisked when the tool is named but not yet generated for. */
export function libLabel(lib: Library) {
  return lib.v1 ? lib.name : `${lib.name}*`;
}
