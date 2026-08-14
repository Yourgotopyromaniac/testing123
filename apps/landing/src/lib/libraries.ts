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
};

export const LIBRARIES: Library[] = [
  { name: "Vitest", v1: true },
  { name: "Jest", v1: true },
  { name: "Testing Library", v1: true },
  { name: "Playwright", v1: false },
  { name: "Cypress", v1: false },
];

/** Display name, asterisked when the tool is named but not yet generated for. */
export function libLabel(lib: Library) {
  return lib.v1 ? lib.name : `${lib.name}*`;
}
