import type { ReactNode } from 'react';
import type { PillTone } from '../../types/app';

interface PillBadgeProps {
  tone?: PillTone;
  children: ReactNode;
  className?: string;
}

const toneStyles: Record<PillTone, { bg: string; color: string }> = {
  emerald: { bg: 'var(--pill-emerald-bg)', color: 'var(--pill-emerald-text)' },
  amber: { bg: 'var(--pill-amber-bg)', color: 'var(--pill-amber-text)' },
  teal: { bg: 'var(--pill-teal-bg)', color: 'var(--pill-teal-text)' },
  indigo: { bg: 'var(--pill-indigo-bg)', color: 'var(--pill-indigo-text)' },
  rose: { bg: 'var(--pill-rose-bg)', color: 'var(--pill-rose-text)' },
  neutral: { bg: 'var(--pill-neutral-bg)', color: 'var(--pill-neutral-text)' },
};

export function PillBadge({
  tone = 'neutral',
  children,
  className = '',
}: PillBadgeProps) {
  const style = toneStyles[tone];
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold tracking-wide whitespace-nowrap ${className}`}
      style={{ backgroundColor: style.bg, color: style.color }}
    >
      {children}
    </span>
  );
}
