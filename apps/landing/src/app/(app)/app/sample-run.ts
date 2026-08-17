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
