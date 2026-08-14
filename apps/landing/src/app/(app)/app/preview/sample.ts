import type { TestCase } from "@/lib/ai/schema";

/**
 * Fixtures for the loading-state gallery. Written by hand, never fetched — the
 * whole point of that route is reviewing motion and colour without spending a
 * generation.
 */

export const PREVIEW_CASES: TestCase[] = [
  {
    id: "increments",
    title: "calls onChange with value + 1 when Increase is pressed",
    kind: "Behaviour",
    reasoning:
      "The happy path, and the one case that fails loudest if the handler is wired to the wrong button. Assert the argument, not just that onChange fired — a stepper that always emits the same number still passes a truthy check.",
    catches:
      "changing `onChange(clamp(value + 1))` to `onChange(clamp(value))` in the Increase button's onClick handler",
    mocks: [],
  },
  {
    id: "typed-nan",
    title: "handles a non-numeric entry without emitting NaN",
    kind: "Edge case",
    reasoning:
      "Number('') is 0, but Number('abc') is NaN, and clamp(NaN) returns NaN — Math.min/max propagate it. The component will happily hand NaN to its parent.",
    catches:
      "Number(e.target.value) evaluates to NaN for non-numeric input, so Math.min(max, Math.max(min, NaN)) evaluates to NaN and onChange is called with NaN",
    mocks: [],
  },
  {
    id: "fetches-user",
    title: "renders the name returned by the API once the request settles",
    kind: "Integration",
    reasoning:
      "Exercises the effect, the loading branch and the resolved branch in one pass. The child card is rendered for real so a broken prop hand-off surfaces here rather than passing silently.",
    catches: "dropping the `name` prop from <UserCard /> in UserProfile",
    mocks: [
      {
        target: "./api",
        boundary: "external",
        justification:
          "getUser performs an asynchronous request to a backend server.",
      },
    ],
  },
];

/**
 * Deliberately exercises every token type the theme maps: comments, strings,
 * template literals, keywords, arrow functions, JSX tags and attributes,
 * numbers, booleans and class names. If a colour looks wrong, it is visible
 * here.
 */
export const PREVIEW_CODE = `// Boundary: reaching the clamp through the input, not the disabled button.
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi } from "vitest";

const LABEL = \`Increase\`;

it("clamps a typed value above max down to max", async () => {
  const onChange = vi.fn();
  const user = userEvent.setup();

  render(<QuantityStepper value={98} max={99} disabled={false} onChange={onChange} />);

  const field = screen.getByRole("spinbutton");
  await user.clear(field);
  await user.type(field, "250");

  expect(onChange).toHaveBeenLastCalledWith(99);
  expect(within(screen.getByRole("group")).getByText(LABEL)).toBeVisible();
});`;
