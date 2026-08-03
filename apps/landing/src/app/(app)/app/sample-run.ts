/**
 * Pre-baked run. Stands in for the API until it exists: one component in, a
 * ranked set of cases out, each with the reasoning that justifies it.
 *
 * The reasoning is the product — §4.4's "Reveal On Demand" — so it is kept
 * behind a per-case reveal rather than printed alongside the case.
 */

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
  reasoning: string;
};

export const SAMPLE_CASES: TestCase[] = [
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
