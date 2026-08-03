
export const SAMPLE_COMPONENT = `export function QuantityStepper({
  value,
  min = 0,
  max = 99,
  disabled = false,
  onChange,
}) {
  const clamp = (n) => Math.min(max, Math.max(min, n));

  return (
    <div className="stepper">
      <button
        aria-label="Decrease"
        disabled={disabled || value <= min}
        onClick={() => onChange(clamp(value - 1))}
      >
        −
      </button>

      <input
        type="number"
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(clamp(Number(e.target.value)))}
      />

      <button
        aria-label="Increase"
        disabled={disabled || value >= max}
        onClick={() => onChange(clamp(value + 1))}
      >
        +
      </button>
    </div>
  );
}`;

export type TestCase = {
  id: string;
  title: string;
  kind: "Behaviour" | "Boundary" | "Edge case" | "Accessibility";
  /** Shown with the case. The reasoning IS the teaching. */
  reasoning: string;
  /** Held back until asked for — this is the "reveal on demand" half. */
  code: string;
};

const BASE: Omit<TestCase, "code">[] = [
  {
    id: "increments",
    title: "calls onChange with value + 1 when Increase is pressed",
    kind: "Behaviour",
    reasoning:
      "The happy path, and the one case that fails loudest if the handler is wired to the wrong button. Assert the argument, not just that onChange fired — a stepper that always emits the same number still passes a truthy check.",
  },
  {
    id: "clamp-max",
    title: "does not exceed max when already at the ceiling",
    kind: "Boundary",
    reasoning:
      "clamp() and the disabled prop both guard this, which means either one can silently stop working without a test noticing. Exercise the clamp directly by driving the input rather than the button, or you are only ever testing the disabled attribute.",
  },
  {
    id: "clamp-min",
    title: "does not go below min when already at the floor",
    kind: "Boundary",
    reasoning:
      "The mirror of the ceiling case. Worth writing separately because min defaults to 0 while max defaults to 99 — an off-by-one that only shows at one end is easy to ship.",
  },
  {
    id: "typed-nan",
    title: "handles a non-numeric entry without emitting NaN",
    kind: "Edge case",
    reasoning:
      "Number('') is 0, but Number('abc') is NaN, and clamp(NaN) returns NaN — Math.min/max propagate it. The component will happily hand NaN to its parent. This is the bug this component actually has, and typing into the field is the only way to reach it.",
  },
  {
    id: "disabled",
    title: "emits nothing while disabled",
    kind: "Behaviour",
    reasoning:
      "Covers all three controls at once. A test that only checks the buttons misses the input, which is disabled by a separate expression and is the easier one to forget when the prop is added later.",
  },
  {
    id: "labels",
    title: "exposes both controls by accessible name",
    kind: "Accessibility",
    reasoning:
      "The buttons render '−' and '+', which are punctuation, not names. Querying by role and name is what makes the other five cases readable — and it fails the moment someone swaps the glyphs for icons.",
  },
];

/**
 * The written test for each case, keyed by id. Vitest + Testing Library, which
 * is what the stack section on the site claims to cover.
 */
const CODE: Record<string, string> = {
  increments: `it("calls onChange with value + 1 when Increase is pressed", async () => {
  const onChange = vi.fn();
  render(<QuantityStepper value={3} onChange={onChange} />);

  await userEvent.click(screen.getByRole("button", { name: "Increase" }));

  expect(onChange).toHaveBeenCalledWith(4);
});`,

  "clamp-max": `it("does not exceed max when already at the ceiling", async () => {
  const onChange = vi.fn();
  render(<QuantityStepper value={99} max={99} onChange={onChange} />);

  // Drive the input, not the button — the button is disabled at the
  // ceiling, so clicking it would only ever test the disabled attribute.
  await userEvent.type(screen.getByRole("spinbutton"), "100");

  expect(onChange).toHaveBeenLastCalledWith(99);
});`,

  "clamp-min": `it("does not go below min when already at the floor", async () => {
  const onChange = vi.fn();
  render(<QuantityStepper value={0} min={0} onChange={onChange} />);

  await userEvent.type(screen.getByRole("spinbutton"), "-5");

  expect(onChange).toHaveBeenLastCalledWith(0);
});`,

  "typed-nan": `it("handles a non-numeric entry without emitting NaN", async () => {
  const onChange = vi.fn();
  render(<QuantityStepper value={5} onChange={onChange} />);

  await userEvent.type(screen.getByRole("spinbutton"), "abc");

  // Currently FAILS: Number("abc") is NaN, and Math.min/max propagate it,
  // so clamp(NaN) returns NaN and the parent is handed NaN.
  expect(onChange).not.toHaveBeenCalledWith(NaN);
});`,

  disabled: `it("emits nothing while disabled", async () => {
  const onChange = vi.fn();
  render(<QuantityStepper value={3} disabled onChange={onChange} />);

  await userEvent.click(screen.getByRole("button", { name: "Increase" }));
  await userEvent.click(screen.getByRole("button", { name: "Decrease" }));
  await userEvent.type(screen.getByRole("spinbutton"), "7");

  expect(onChange).not.toHaveBeenCalled();
});`,

  labels: `it("exposes both controls by accessible name", () => {
  render(<QuantityStepper value={1} onChange={() => {}} />);

  expect(screen.getByRole("button", { name: "Increase" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Decrease" })).toBeInTheDocument();
});`,
};

export const SAMPLE_CASES: TestCase[] = BASE.map((c) => ({
  ...c,
  code: CODE[c.id],
}));

/** The whole suite, for the copy-all action. */
export const SAMPLE_SUITE = [
  `import { render, screen } from "@testing-library/react";`,
  `import userEvent from "@testing-library/user-event";`,
  `import { describe, it, expect, vi } from "vitest";`,
  `import { QuantityStepper } from "./QuantityStepper";`,
  ``,
  `describe("QuantityStepper", () => {`,
  SAMPLE_CASES.map((c) => CODE[c.id].replace(/^/gm, "  ")).join("\n\n"),
  `});`,
].join("\n");
