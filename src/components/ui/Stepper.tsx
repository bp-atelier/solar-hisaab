import { Minus, Plus } from 'lucide-react';

interface StepperProps {
  value: number;
  min?: number;
  max?: number;
  onChange: (next: number) => void;
  label: string;
}

export function Stepper({
  value,
  min = 0,
  max = 50,
  onChange,
  label,
}: StepperProps) {
  return (
    <div
      className="inline-flex items-center rounded-xl border p-0.5"
      style={{
        backgroundColor: 'var(--bg-surface-muted)',
        borderColor: 'var(--border-subtle)',
      }}
      role="group"
      aria-label={label}
    >
      <button
        type="button"
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={value <= min}
        aria-label={`Decrease ${label}`}
        className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg transition-colors disabled:cursor-not-allowed disabled:opacity-40"
        style={{
          backgroundColor: value > min ? 'var(--bg-surface)' : 'transparent',
          color: 'var(--text-primary)',
        }}
      >
        <Minus className="h-4 w-4" strokeWidth={2.5} />
      </button>

      <span
        className="min-w-[30px] text-center text-[15px] font-bold tabular-nums"
        style={{ color: 'var(--text-primary)' }}
      >
        {value}
      </span>

      <button
        type="button"
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={value >= max}
        aria-label={`Increase ${label}`}
        className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg transition-colors disabled:cursor-not-allowed disabled:opacity-40"
        style={{
          backgroundColor: 'var(--accent-emerald)',
          color: '#FFFFFF',
        }}
      >
        <Plus className="h-4 w-4" strokeWidth={2.5} />
      </button>
    </div>
  );
}
