import type { ReactElement } from "react";

import { cn } from "../../lib/utils";

export interface OptionCardGroupOption {
  value: string;
  label: string;
  description: string;
}

interface OptionCardGroupProps {
  label: string;
  value: string;
  options: OptionCardGroupOption[];
  onChange: (value: string) => void;
  disabled?: boolean;
}

// Render radio-style choices as a segmented pill control with helper text.
export function OptionCardGroup({
  label,
  value,
  options,
  onChange,
  disabled,
}: OptionCardGroupProps): ReactElement {
  const selectedOption = options.find((option) => option.value === value);
  const selectedDescription = selectedOption ? selectedOption.description : "";

  return (
    <div>
      <div className="text-xs font-medium text-[var(--ink-muted)] mb-1">
        {label}
      </div>
      <div
        role="radiogroup"
        aria-label={label}
        className="flex w-full gap-1 rounded-full border border-[var(--border)] bg-[var(--surface-2)] p-1"
      >
        {options.map((option) => {
          const selected = option.value === value;

          return (
            <button
              key={option.value}
              type="button"
              role="radio"
              aria-checked={selected}
              disabled={disabled}
              onClick={() => onChange(option.value)}
              className={cn(
                "flex-1 min-w-0 rounded-full px-3 py-1.5 text-sm font-medium text-center whitespace-nowrap transition-colors",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]/40",
                "disabled:cursor-not-allowed disabled:opacity-50",
                selected
                  ? "bg-[var(--surface)] text-[var(--accent-strong)] border border-[var(--border)] shadow-sm"
                  : "border border-transparent text-[var(--ink-muted)] hover:text-[var(--ink)]"
              )}
            >
              {option.label}
            </button>
          );
        })}
      </div>
      {selectedDescription.length > 0 && (
        <p className="mt-1.5 text-xs leading-snug text-[var(--ink-muted)]">
          {selectedDescription}
        </p>
      )}
    </div>
  );
}
