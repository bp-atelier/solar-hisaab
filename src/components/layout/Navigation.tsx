import { BookOpen, Calculator, FileSearch, Home, type LucideIcon } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import type { TabId } from '../../types/app';

const TABS: { id: TabId; icon: LucideIcon }[] = [
  { id: 'calculator', icon: Calculator },
  { id: 'layout', icon: Home },
  { id: 'quote', icon: FileSearch },
  { id: 'wiki', icon: BookOpen },
];

/** Desktop top segmented bar */
export function DesktopNav() {
  const { state, t, dispatch } = useAppStore();

  return (
    <nav
      aria-label="Primary"
      className="mx-auto hidden max-w-5xl px-5 pt-4 md:block"
    >
      <div
        className="grid grid-cols-4 gap-1.5 rounded-2xl border p-1.5"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)',
          boxShadow: 'var(--card-shadow)',
        }}
      >
        {TABS.map(({ id, icon: Icon }) => {
          const active = state.activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => dispatch({ type: 'SET_TAB', tab: id })}
              aria-current={active ? 'page' : undefined}
              className="flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-xl px-3 text-[14px] font-semibold transition-all duration-150"
              style={{
                backgroundColor: active ? 'var(--pill-emerald-bg)' : 'transparent',
                color: active ? 'var(--pill-emerald-text)' : 'var(--text-secondary)',
              }}
            >
              <Icon className="h-[18px] w-[18px]" strokeWidth={active ? 2.4 : 2} />
              <span>{t.nav[id]}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

/** Mobile sticky bottom navigation bar */
export function MobileBottomNav() {
  const { state, t, dispatch } = useAppStore();

  return (
    <nav
      aria-label="Primary"
      className="pb-safe fixed inset-x-0 bottom-0 z-30 border-t backdrop-blur-md md:hidden"
      style={{
        backgroundColor: 'var(--bg-header)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      <div className="grid grid-cols-4 gap-1 px-2 pt-1.5">
        {TABS.map(({ id, icon: Icon }) => {
          const active = state.activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => dispatch({ type: 'SET_TAB', tab: id })}
              aria-current={active ? 'page' : undefined}
              className="flex min-h-[52px] cursor-pointer flex-col items-center justify-center gap-1 rounded-xl px-1 py-1 text-[11px] font-semibold transition-colors"
              style={{
                backgroundColor: active ? 'var(--pill-emerald-bg)' : 'transparent',
                color: active ? 'var(--pill-emerald-text)' : 'var(--text-muted)',
              }}
            >
              <Icon className="h-5 w-5" strokeWidth={active ? 2.4 : 2} />
              <span className="truncate">{t.nav[id]}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
