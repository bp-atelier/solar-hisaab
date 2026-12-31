import { useState, type ReactNode } from 'react';
import { ChevronRight } from 'lucide-react';
import type { PillTone } from '../../types/app';
import { PillBadge } from './PillBadge';
import {
  CutoutFallback,
  SceneBackdropFallback,
  type FallbackKind,
} from './CardFallbacks';

interface PhotoCardProps {
  title: string;
  subtitle: string;
  badgeText: string;
  badgeTone?: PillTone;
  thumbSrc?: string;
  backdropSrc?: string;
  fallbackKind?: FallbackKind;
  onClick?: () => void;
  ariaLabel?: string;
  rightSlot?: ReactNode;
  className?: string;
}

/**
 * Reusable photo-backed horizontal catalog card following SPEC.md Section 2:
 * - Left anchor: 56×56 rounded cutout container with SVG fallback
 * - Center stack: Bold 1-line title, 1-line subtitle, compact semantic pill badge
 * - Right visual: Contextual WebP scene photo masked with a left-fade gradient
 *   and SVG fallback, topped by a circular chevron button
 */
export function PhotoCard({
  title,
  subtitle,
  badgeText,
  badgeTone = 'emerald',
  thumbSrc,
  backdropSrc,
  fallbackKind = 'home',
  onClick,
  ariaLabel,
  rightSlot,
  className = '',
}: PhotoCardProps) {
  const [thumbFailed, setThumbFailed] = useState(false);
  const [backdropFailed, setBackdropFailed] = useState(false);

  const showThumbImg = Boolean(thumbSrc && !thumbFailed);
  const showBackdropImg = Boolean(backdropSrc && !backdropFailed);
  const isInteractive = Boolean(onClick);

  const baseClass =
    'group relative flex w-full items-center gap-3.5 overflow-hidden rounded-[18px] p-3.5 text-left transition-all duration-150';

  const content = (
    <>
      {/* Right-aligned masked backdrop visual */}
      <div
        className="photo-card-fade pointer-events-none absolute inset-y-0 right-0 w-[46%] overflow-hidden"
        aria-hidden="true"
      >
        {showBackdropImg ? (
          <img
            src={backdropSrc}
            alt=""
            loading="lazy"
            onError={() => setBackdropFailed(true)}
            className="h-full w-full object-cover object-right opacity-90 transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <SceneBackdropFallback kind={fallbackKind} />
        )}
      </div>

      {/* Left 56x56 cutout icon container */}
      <div
        className="relative z-10 flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl border"
        style={{
          backgroundColor: 'var(--bg-icon-well)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        {showThumbImg ? (
          <img
            src={thumbSrc}
            alt=""
            loading="lazy"
            onError={() => setThumbFailed(true)}
            className="h-full w-full object-cover"
          />
        ) : (
          <CutoutFallback kind={fallbackKind} />
        )}
      </div>

      {/* Center text stack */}
      <div className="relative z-10 min-w-0 flex-1 pr-2">
        <h3
          className="truncate text-[16px] leading-snug font-bold sm:text-[17px]"
          style={{ color: 'var(--text-primary)' }}
        >
          {title}
        </h3>
        <p
          className="mt-0.5 truncate text-[13px] leading-snug"
          style={{ color: 'var(--text-secondary)' }}
        >
          {subtitle}
        </p>
        <div className="mt-2">
          <PillBadge tone={badgeTone}>{badgeText}</PillBadge>
        </div>
      </div>

      {/* Right circular chevron or custom slot */}
      <div className="relative z-10 shrink-0">
        {rightSlot ? (
          rightSlot
        ) : (
          <span
            className="flex h-11 w-11 items-center justify-center rounded-full border backdrop-blur-xs transition-transform duration-150 group-hover:translate-x-0.5"
            style={{
              backgroundColor: 'color-mix(in srgb, var(--bg-surface) 84%, transparent)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)',
            }}
          >
            <ChevronRight className="h-5 w-5" />
          </span>
        )}
      </div>
    </>
  );

  const cardStyle = {
    backgroundColor: 'var(--bg-surface)',
    border: '1px solid var(--border-subtle)',
    boxShadow: 'var(--card-shadow)',
  };

  if (isInteractive) {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-label={ariaLabel ?? title}
        className={`${baseClass} cursor-pointer active:scale-[0.99] ${className}`}
        style={cardStyle}
      >
        {content}
      </button>
    );
  }

  return (
    <div className={`${baseClass} ${className}`} style={cardStyle}>
      {content}
    </div>
  );
}
