import { Cloud, Moon, Sun, Tag, Trees } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import type {
  BatteryLocation,
  PanelPlacement,
  SystemTopology,
  TimeOfDay,
} from '../../types/diagram';

const TOPOLOGIES: SystemTopology[] = ['off-grid', 'on-grid', 'hybrid'];
const TIMES: TimeOfDay[] = ['sunny_day', 'cloudy_day', 'night'];
const PLACEMENTS: PanelPlacement[] = ['roof_low', 'roof_elevated', 'ground_yard'];
const LOCATIONS: BatteryLocation[] = [
  'veranda_shaded',
  'store_room_vented',
  'sealed_sun_box',
];

export function DiagramControls() {
  const { state, t, dispatch } = useAppStore();
  const d = state.diagramState;

  const set = (patch: Partial<typeof d>) =>
    dispatch({ type: 'UPDATE_DIAGRAM', patch });

  const chipStyle = (active: boolean, accent: string, pillBg: string, pillText: string) => ({
    backgroundColor: active ? pillBg : 'var(--bg-surface-muted)',
    borderColor: active ? accent : 'var(--border-subtle)',
    color: active ? pillText : 'var(--text-primary)',
  });

  return (
    <div
      className="grid gap-4 rounded-2xl border p-4 sm:grid-cols-2"
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderColor: 'var(--border-subtle)',
        boxShadow: 'var(--card-shadow)',
      }}
    >
      {/* Topology */}
      <div className="space-y-1.5">
        <span className="text-[12px] font-bold tracking-wider uppercase" style={{ color: 'var(--text-muted)' }}>
          {t.diagram.topologyLabel}
        </span>
        <div className="grid grid-cols-3 gap-1.5">
          {TOPOLOGIES.map((topo) => (
            <button
              key={topo}
              type="button"
              onClick={() => set({ topology: topo })}
              className="min-h-[44px] cursor-pointer rounded-xl border px-2 text-[12px] font-bold transition-colors"
              style={chipStyle(
                d.topology === topo,
                'var(--accent-teal)',
                'var(--pill-teal-bg)',
                'var(--pill-teal-text)',
              )}
            >
              {t.calc.goals[topo].badge}
            </button>
          ))}
        </div>
      </div>

      {/* Time of Day */}
      <div className="space-y-1.5">
        <span className="text-[12px] font-bold tracking-wider uppercase" style={{ color: 'var(--text-muted)' }}>
          {t.diagram.timeLabel}
        </span>
        <div className="grid grid-cols-3 gap-1.5">
          {TIMES.map((time) => {
            const Icon = time === 'sunny_day' ? Sun : time === 'cloudy_day' ? Cloud : Moon;
            return (
              <button
                key={time}
                type="button"
                onClick={() => set({ timeOfDay: time })}
                className="flex min-h-[44px] cursor-pointer items-center justify-center gap-1 rounded-xl border px-2 text-[12px] font-bold transition-colors"
                style={chipStyle(
                  d.timeOfDay === time,
                  'var(--accent-amber)',
                  'var(--pill-amber-bg)',
                  'var(--pill-amber-text)',
                )}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{t.diagram.times[time]}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Panel Placement */}
      <div className="space-y-1.5">
        <span className="text-[12px] font-bold tracking-wider uppercase" style={{ color: 'var(--text-muted)' }}>
          {t.diagram.panelPlacementLabel}
        </span>
        <div className="grid grid-cols-3 gap-1.5">
          {PLACEMENTS.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => set({ panelPlacement: p })}
              className="min-h-[44px] cursor-pointer rounded-xl border px-1.5 text-[11px] leading-tight font-bold transition-colors sm:text-[12px]"
              style={chipStyle(
                d.panelPlacement === p,
                'var(--accent-emerald)',
                'var(--pill-emerald-bg)',
                'var(--pill-emerald-text)',
              )}
            >
              {t.diagram.placements[p]}
            </button>
          ))}
        </div>
      </div>

      {/* Battery & Inverter Location */}
      <div className="space-y-1.5">
        <span className="text-[12px] font-bold tracking-wider uppercase" style={{ color: 'var(--text-muted)' }}>
          {t.diagram.batteryLocationLabel}
        </span>
        <div className="grid grid-cols-3 gap-1.5">
          {LOCATIONS.map((loc) => (
            <button
              key={loc}
              type="button"
              onClick={() => set({ batteryLocation: loc })}
              className="min-h-[44px] cursor-pointer rounded-xl border px-1.5 text-[11px] leading-tight font-bold transition-colors sm:text-[12px]"
              style={chipStyle(
                d.batteryLocation === loc,
                loc === 'sealed_sun_box' ? 'var(--accent-rose)' : 'var(--accent-indigo)',
                loc === 'sealed_sun_box' ? 'var(--pill-rose-bg)' : 'var(--pill-indigo-bg)',
                loc === 'sealed_sun_box' ? 'var(--pill-rose-text)' : 'var(--pill-indigo-text)',
              )}
            >
              {t.diagram.batteryLocations[loc]}
            </button>
          ))}
        </div>
      </div>

      {/* Toggles row */}
      <div className="flex flex-wrap gap-2 sm:col-span-2">
        <button
          type="button"
          onClick={() => set({ hasRoofShade: !d.hasRoofShade })}
          className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl border px-3.5 text-[13px] font-semibold transition-colors"
          style={chipStyle(
            d.hasRoofShade,
            'var(--accent-amber)',
            'var(--pill-amber-bg)',
            'var(--pill-amber-text)',
          )}
        >
          <Trees className="h-4 w-4" />
          <span>{t.diagram.toggleShade}</span>
        </button>

        <button
          type="button"
          onClick={() => set({ showLabels: !d.showLabels })}
          className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl border px-3.5 text-[13px] font-semibold transition-colors"
          style={chipStyle(
            d.showLabels,
            'var(--accent-teal)',
            'var(--pill-teal-bg)',
            'var(--pill-teal-text)',
          )}
        >
          <Tag className="h-4 w-4" />
          <span>{t.diagram.toggleLabels}</span>
        </button>
      </div>
    </div>
  );
}
