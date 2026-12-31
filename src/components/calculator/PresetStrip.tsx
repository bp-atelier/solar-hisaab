import { Droplets, Home, Monitor, Store } from 'lucide-react';
import { PRESETS } from '../../data/appliances';
import { getLocalized } from '../../i18n';
import { useAppStore } from '../../store/useAppStore';

const PRESET_ICONS = {
  small_home: Home,
  wfh_desk: Monitor,
  kirana_shop: Store,
  farm_borewell: Droplets,
} as const;

export function PresetStrip() {
  const { state, t, dispatch } = useAppStore();

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between px-0.5">
        <h3
          className="text-[12px] font-bold tracking-wider uppercase"
          style={{ color: 'var(--text-muted)' }}
        >
          {t.calc.presetsLabel}
        </h3>
        {Object.keys(state.calculatorState.selections).length > 0 && (
          <button
            type="button"
            onClick={() => dispatch({ type: 'CLEAR_APPLIANCES' })}
            className="min-h-[36px] cursor-pointer rounded-lg px-2 text-[12px] font-semibold transition-colors"
            style={{ color: 'var(--accent-rose)' }}
          >
            {t.common.clear}
          </button>
        )}
      </div>

      <div className="no-scrollbar flex gap-2.5 overflow-x-auto pb-1">
        {PRESETS.map((preset) => {
          const Icon = PRESET_ICONS[preset.id as keyof typeof PRESET_ICONS] ?? Home;
          const active = state.calculatorState.activePresetId === preset.id;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => dispatch({ type: 'APPLY_PRESET', presetId: preset.id })}
              className="flex min-h-[58px] shrink-0 cursor-pointer items-center gap-2.5 rounded-2xl border px-3.5 py-2 text-left transition-all active:scale-[0.98]"
              style={{
                backgroundColor: active ? 'var(--pill-emerald-bg)' : 'var(--bg-surface)',
                borderColor: active ? 'var(--accent-emerald)' : 'var(--border-subtle)',
                boxShadow: 'var(--card-shadow)',
              }}
            >
              <span
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
                style={{
                  backgroundColor: active ? 'var(--bg-surface)' : 'var(--bg-icon-well)',
                  color: active ? 'var(--accent-emerald)' : 'var(--text-primary)',
                }}
              >
                <Icon className="h-5 w-5" strokeWidth={2.2} />
              </span>
              <span>
                <span
                  className="block text-[14px] leading-tight font-bold whitespace-nowrap"
                  style={{
                    color: active ? 'var(--pill-emerald-text)' : 'var(--text-primary)',
                  }}
                >
                  {getLocalized(preset.label, state.language)}
                </span>
                <span
                  className="mt-0.5 block text-[11px] leading-tight whitespace-nowrap"
                  style={{ color: 'var(--text-muted)' }}
                >
                  {getLocalized(preset.subtitle, state.language)}
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
