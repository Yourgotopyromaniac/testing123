/**
 * The component the textarea is pre-filled with.
 *
 * Chosen because it has a real bug: `clamp(NaN)` returns NaN, so typing a
 * non-numeric value hands NaN to the parent. A generator worth anything should
 * find it, which makes this the fastest way to judge a change to the prompt.
 *
 * Everything else that used to live here — the hardcoded cases and their test
 * code — is gone. Cases now come from the model; see lib/ai.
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
