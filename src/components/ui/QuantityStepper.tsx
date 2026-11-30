"use client";

import { cx } from "@/lib/format";

type Props = {
  value: number;
  onChange: (next: number) => void;
  min?: number;
  max?: number;
  /** What is being counted, for the accessible names. */
  label: string;
  size?: "sm" | "md";
  className?: string;
};

export function QuantityStepper({
  value,
  onChange,
  min = 1,
  max = 24,
  label,
  size = "md",
  className,
}: Props) {
  const cell = size === "md" ? "h-13 w-12 text-[1.25rem]" : "h-10 w-9 text-[1rem]";
  const button =
    "grid place-items-center font-display font-black leading-none transition-colors " +
    "hover:bg-ink hover:text-stock disabled:pointer-events-none disabled:opacity-30";

  return (
    <div
      role="group"
      aria-label={`Quantity of ${label}`}
      className={cx("inline-flex items-stretch border-2 border-ink", className)}
    >
      <button
        type="button"
        className={cx(button, cell)}
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={value <= min}
        aria-label="Remove one"
      >
        <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" aria-hidden="true">
          <path d="M2 8h12" stroke="currentColor" strokeWidth="3" />
        </svg>
      </button>
      <span
        aria-live="polite"
        className={cx(
          "grid place-items-center border-x-2 border-ink font-display font-black tabular-nums leading-none",
          cell,
        )}
      >
        {value}
      </span>
      <button
        type="button"
        className={cx(button, cell)}
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={value >= max}
        aria-label="Add one"
      >
        <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" aria-hidden="true">
          <path d="M2 8h12M8 2v12" stroke="currentColor" strokeWidth="3" />
        </svg>
      </button>
    </div>
  );
}
