import { Info, Moon, Sun } from 'lucide-react';
import { formatINRCompact } from '../../engine/solarMath';
import { useAppStore } from '../../store/useAppStore';

interface HeaderProps {
  onOpenAbout: () => void;
}

export function Header({ onOpenAbout }: HeaderProps) {
  const { state, sizing, t, dispatch } = useAppStore();
  const isDark = state.theme === 'dark';

  const setupPill =
    sizing.systemKw > 0
      ? `${sizing.systemKw} kW • ${t.app.estPrefix} ${formatINRCompact(sizing.estimatedLowINR)}`
      : t.app.setupPillEmpty;

  return (
    <header
      className="sticky top-0 z-30 border-b backdrop-blur-md"
      style={{
        backgroundColor: 'var(--bg-header)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-2 px-3 sm:px-5">
        <div className="flex min-w-0 items-center gap-2.5">
          <div
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border"
            style={{
              backgroundColor: 'var(--pill-emerald-bg)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <Sun
              className="h-5 w-5"
              style={{ color: 'var(--accent-amber)' }}
              strokeWidth={2.4}
            />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1
                className="truncate text-[16px] leading-tight font-bold sm:text-[18px]"
                style={{ color: 'var(--text-primary)' }}
              >
                {t.app.name}
              </h1>
              <span
                className="hidden rounded-full px-2.5 py-0.5 text-[11px] font-semibold md:inline-flex"
                style={{
                  backgroundColor: 'var(--pill-teal-bg)',
                  color: 'var(--pill-teal-text)',
                }}
              >
                {setupPill}
              </span>
            </div>
            <p
              className="truncate text-[11px] leading-tight"
              style={{ color: 'var(--text-muted)' }}
            >
              {t.app.offlineBadge}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={() => dispatch({ type: 'TOGGLE_LANGUAGE' })}
            aria-label={t.header.toggleLangAria}
            className="flex h-11 min-w-[44px] cursor-pointer items-center justify-center rounded-xl border px-2.5 text-[13px] font-bold transition-colors"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)',
            }}
          >
            {t.header.toggleLang}
          </button>

          <button
            type="button"
            onClick={() => dispatch({ type: 'TOGGLE_THEME' })}
            aria-label={isDark ? t.header.toggleThemeLightAria : t.header.toggleThemeDarkAria}
            className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl border transition-colors"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)',
            }}
          >
            {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>

          <button
            type="button"
            onClick={onOpenAbout}
            aria-label={t.header.aboutAria}
            className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl border transition-colors"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-secondary)',
            }}
          >
            <Info className="h-5 w-5" />
          </button>
        </div>
      </div>
    </header>
  );
}
