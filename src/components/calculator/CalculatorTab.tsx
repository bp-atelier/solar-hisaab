import { useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Info,
  Plus,
  Settings2,
  Sun,
  Trash2,
} from 'lucide-react';
import {
  APPLIANCE_CATALOG,
  PANEL_WATT_OPTIONS,
  REGION_PRESETS,
} from '../../data/appliances';
import {
  getEffectiveLossPercent,
  getEffectiveSunHours,
} from '../../engine/solarMath';
import { getLocalized } from '../../i18n';
import { useAppStore } from '../../store/useAppStore';
import type {
  ApplianceCategory,
  BatteryType,
  RegionPreset,
} from '../../types/calculator';
import type { SystemTopology } from '../../types/diagram';
import { PillBadge } from '../ui/PillBadge';
import { Stepper } from '../ui/Stepper';
import { ApplianceArt } from './ApplianceArt';
import { ElectricityBillVisualizer } from './ElectricityBillVisualizer';
import { PresetStrip } from './PresetStrip';
import { ResultSummaryBanner } from './ResultSummaryBanner';

const HOUR_PRESETS = [0, 2, 4, 8, 12] as const;
const TOPOLOGIES: SystemTopology[] = ['off-grid', 'on-grid', 'hybrid'];
const CATEGORY_ORDER: ApplianceCategory[] = ['lighting', 'cooling', 'work', 'heavy'];

export function CalculatorTab() {
  const { state, sizing, t, dispatch } = useAppStore();
  const [optionsOpen, setOptionsOpen] = useState(false);
  const [openWattEditorId, setOpenWattEditorId] = useState<string | null>(null);

  // Custom appliance creation form state
  const [customName, setCustomName] = useState('');
  const [customWatts, setCustomWatts] = useState('1200');
  const [customDay, setCustomDay] = useState('1');
  const [customNight, setCustomNight] = useState('0');
  const [customSurge, setCustomSurge] = useState('1');

  const calc = state.calculatorState;
  const sunHoursUsed = getEffectiveSunHours(calc);
  const lossPercentUsed = getEffectiveLossPercent(calc);
  const totalDailyWh = sizing.dailyWh;
  const customAppliances = calc.customAppliances ?? [];

  const updateItem = (
    id: string,
    defaultWatts: number,
    defaultDay: number,
    defaultNight: number,
    patch: Partial<{ qty: number; watts: number; dayHours: number; nightHours: number }>,
  ) => {
    const existing = calc.selections[id] ?? {
      id,
      qty: 0,
      watts: defaultWatts,
      dayHours: defaultDay,
      nightHours: defaultNight,
    };
    dispatch({
      type: 'SET_APPLIANCE_SELECTION',
      id,
      selection: { ...existing, ...patch },
    });
  };

  const handleAddCustom = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = customName.trim();
    if (!trimmed) return;
    const watts = Math.max(1, Number(customWatts) || 100);
    const day = Math.max(0, Math.min(24, Number(customDay) || 0));
    const night = Math.max(0, Math.min(24, Number(customNight) || 0));
    const surgeFactor = Math.max(1, Math.min(3, Number(customSurge) || 1));

    const id = `custom_${Date.now()}`;
    dispatch({
      type: 'ADD_CUSTOM_APPLIANCE',
      qty: 1,
      appliance: {
        id,
        name: trimmed,
        watts,
        surgeFactor,
        defaultDayHours: day,
        defaultNightHours: night,
      },
    });
    setCustomName('');
    setCustomWatts('500');
    setCustomDay('1');
    setCustomNight('0');
    setCustomSurge('1');
  };

  const renderApplianceCard = (opts: {
    id: string;
    name: string;
    subtitle: string;
    defaultWatts: number;
    surgeFactor: number;
    defaultDayHours: number;
    defaultNightHours: number;
    isCustom?: boolean;
  }) => {
    const sel = calc.selections[opts.id];
    const qty = sel?.qty ?? 0;
    const watts = sel?.watts ?? opts.defaultWatts;
    const dayHours = sel?.dayHours ?? opts.defaultDayHours;
    const nightHours = sel?.nightHours ?? opts.defaultNightHours;
    const isEditingWatts = openWattEditorId === opts.id;

    const itemTotalHours = Math.max(0, dayHours) + Math.max(0, nightHours);
    const itemDailyWh = Math.round(qty * watts * itemTotalHours);
    const itemDailyUnits = itemDailyWh / 1000;
    const itemMonthlyUnits = itemDailyUnits * 30;
    const otherDailyWh = Math.max(0, totalDailyWh - itemDailyWh);
    const combinedDailyUnits = (otherDailyWh + itemDailyWh) / 1000;
    const sharePct = totalDailyWh > 0 ? Math.round((itemDailyWh / totalDailyWh) * 100) : 0;

    return (
      <div
        key={opts.id}
        className="overflow-hidden rounded-2xl border transition-all"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: qty > 0 ? 'var(--accent-emerald)' : 'var(--border-subtle)',
          boxShadow: 'var(--card-shadow)',
        }}
      >
        <div className="flex items-center gap-3 p-3 sm:gap-3.5 sm:p-3.5">
          <ApplianceArt id={opts.id} active={qty > 0} />

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <h4
                className="text-[15px] leading-snug font-bold sm:text-[16px]"
                style={{ color: 'var(--text-primary)' }}
              >
                {opts.name}
              </h4>
              {opts.surgeFactor > 1 && (
                <PillBadge tone="amber">
                  {opts.surgeFactor}× {t.calc.surgeBadge}
                </PillBadge>
              )}
            </div>
            <p className="mt-0.5 text-[12px] leading-snug" style={{ color: 'var(--text-secondary)' }}>
              {opts.subtitle}
            </p>
            <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
              <PillBadge tone={qty > 0 ? 'emerald' : 'neutral'}>{watts}W</PillBadge>
              {qty > 0 && (
                <span
                  className="rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums"
                  style={{
                    backgroundColor: 'var(--pill-teal-bg)',
                    color: 'var(--pill-teal-text)',
                  }}
                >
                  {itemDailyUnits.toFixed(2)} {t.calc.unitsShort}/d • {itemMonthlyUnits.toFixed(1)}{' '}
                  {t.calc.unitsShort}/mo
                </span>
              )}
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            {opts.isCustom && (
              <button
                type="button"
                onClick={() => dispatch({ type: 'DELETE_CUSTOM_APPLIANCE', id: opts.id })}
                aria-label={t.calc.customDeleteAria}
                className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border transition-colors"
                style={{
                  backgroundColor: 'var(--pill-rose-bg)',
                  borderColor: 'transparent',
                  color: 'var(--pill-rose-text)',
                }}
              >
                <Trash2 className="h-4 w-4" />
              </button>
            )}
            <Stepper
              value={qty}
              min={0}
              max={30}
              label={opts.name}
              onChange={(nextQty) =>
                updateItem(
                  opts.id,
                  opts.defaultWatts,
                  opts.defaultDayHours,
                  opts.defaultNightHours,
                  { qty: nextQty },
                )
              }
            />
          </div>
        </div>

        {/* Expanded usage & energy impact panel when active */}
        {qty > 0 && (
          <div
            className="space-y-2.5 border-t px-3 py-2.5 sm:px-4"
            style={{
              backgroundColor: 'var(--bg-surface-muted)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            {/* Detailed consumption strip */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
              <div className="flex flex-wrap items-center gap-2">
                <span style={{ color: 'var(--text-secondary)' }}>
                  <strong style={{ color: 'var(--text-primary)' }}>{t.calc.itemDailyLabel}:</strong>{' '}
                  {itemDailyWh.toLocaleString('en-IN')} Wh ({itemDailyUnits.toFixed(2)}{' '}
                  {t.calc.unitsShort})
                </span>
                <span style={{ color: 'var(--text-muted)' }}>•</span>
                <span style={{ color: 'var(--text-secondary)' }}>
                  <strong style={{ color: 'var(--text-primary)' }}>{t.calc.itemMonthlyLabel}:</strong>{' '}
                  {itemMonthlyUnits.toFixed(1)} {t.calc.unitsShort}
                </span>
              </div>
              <span
                className="rounded-md px-2 py-0.5 font-bold tabular-nums"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  color: 'var(--accent-teal)',
                }}
              >
                {t.calc.itemCombinedLabel}: {(otherDailyWh / 1000).toFixed(2)} +{' '}
                {itemDailyUnits.toFixed(2)} = {combinedDailyUnits.toFixed(2)} {t.calc.unitsShort}/d (
                {sharePct}%)
              </span>
            </div>

            {/* Day / Night hour presets + edit watts */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2.5">
                <div className="flex items-center gap-1">
                  <span className="text-[11px] font-bold" style={{ color: 'var(--accent-amber)' }}>
                    {t.common.day}:
                  </span>
                  {HOUR_PRESETS.map((h) => {
                    const active = dayHours === h;
                    return (
                      <button
                        key={`d-${h}`}
                        type="button"
                        onClick={() =>
                          updateItem(
                            opts.id,
                            opts.defaultWatts,
                            opts.defaultDayHours,
                            opts.defaultNightHours,
                            { dayHours: h },
                          )
                        }
                        className="min-h-[34px] min-w-[34px] cursor-pointer rounded-lg px-2 text-[11px] font-bold transition-colors"
                        style={{
                          backgroundColor: active ? 'var(--accent-amber)' : 'var(--bg-surface)',
                          color: active ? '#FFFFFF' : 'var(--text-secondary)',
                        }}
                      >
                        {h}
                        {t.common.hrShort}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-1">
                  <span className="text-[11px] font-bold" style={{ color: 'var(--accent-indigo)' }}>
                    {t.common.night}:
                  </span>
                  {HOUR_PRESETS.map((h) => {
                    const active = nightHours === h;
                    return (
                      <button
                        key={`n-${h}`}
                        type="button"
                        onClick={() =>
                          updateItem(
                            opts.id,
                            opts.defaultWatts,
                            opts.defaultDayHours,
                            opts.defaultNightHours,
                            { nightHours: h },
                          )
                        }
                        className="min-h-[34px] min-w-[34px] cursor-pointer rounded-lg px-2 text-[11px] font-bold transition-colors"
                        style={{
                          backgroundColor: active ? 'var(--accent-indigo)' : 'var(--bg-surface)',
                          color: active ? '#FFFFFF' : 'var(--text-secondary)',
                        }}
                      >
                        {h}
                        {t.common.hrShort}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center gap-2">
                {isEditingWatts && (
                  <label
                    className="flex items-center gap-1 text-[11px] font-semibold"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    <input
                      type="number"
                      min={1}
                      max={10000}
                      value={watts}
                      onChange={(e) => {
                        const val = Math.max(1, Number(e.target.value) || opts.defaultWatts);
                        updateItem(
                          opts.id,
                          opts.defaultWatts,
                          opts.defaultDayHours,
                          opts.defaultNightHours,
                          { watts: val },
                        );
                      }}
                      className="min-h-[34px] w-20 rounded-lg border px-2 text-[12px] font-bold tabular-nums"
                      style={{
                        backgroundColor: 'var(--bg-surface)',
                        borderColor: 'var(--border-strong)',
                        color: 'var(--text-primary)',
                      }}
                    />
                    <span>W</span>
                  </label>
                )}
                <button
                  type="button"
                  onClick={() => setOpenWattEditorId(isEditingWatts ? null : opts.id)}
                  aria-label={t.common.editWatts}
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-muted)',
                  }}
                >
                  <Settings2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <section className="space-y-5">
      {/* Intro */}
      <div className="px-0.5">
        <h2
          className="text-[22px] font-bold sm:text-[24px]"
          style={{ color: 'var(--text-primary)' }}
        >
          {t.calc.heading}
        </h2>
        <p className="mt-1 text-[14px]" style={{ color: 'var(--text-secondary)' }}>
          {t.calc.subheading}
        </p>
      </div>

      {/* One-tap presets */}
      <PresetStrip />

      {/* Result Summary Banner */}
      <ResultSummaryBanner />

      {/* Current Electricity Bill vs Solar Generation Visualizer */}
      <ElectricityBillVisualizer />

      {/* System Goal Toggle (3 visual cards) */}
      <div className="space-y-2.5">
        <h3
          className="px-0.5 text-[12px] font-bold tracking-wider uppercase"
          style={{ color: 'var(--text-muted)' }}
        >
          {t.calc.goalLabel}
        </h3>
        <div className="grid gap-2.5 sm:grid-cols-3">
          {TOPOLOGIES.map((topo) => {
            const active = calc.topology === topo;
            const info = t.calc.goals[topo];
            return (
              <button
                key={topo}
                type="button"
                onClick={() => dispatch({ type: 'UPDATE_CALCULATOR', patch: { topology: topo } })}
                className="flex min-h-[76px] cursor-pointer flex-col items-start justify-between rounded-2xl border p-3.5 text-left transition-all active:scale-[0.99]"
                style={{
                  backgroundColor: active ? 'var(--pill-teal-bg)' : 'var(--bg-surface)',
                  borderColor: active ? 'var(--accent-teal)' : 'var(--border-subtle)',
                  boxShadow: 'var(--card-shadow)',
                }}
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <span
                    className="text-[15px] font-bold"
                    style={{ color: active ? 'var(--pill-teal-text)' : 'var(--text-primary)' }}
                  >
                    {info.title}
                  </span>
                  <PillBadge tone={active ? 'teal' : 'neutral'}>{info.badge}</PillBadge>
                </div>
                <span
                  className="mt-1 text-[12px]"
                  style={{ color: active ? 'var(--pill-teal-text)' : 'var(--text-secondary)' }}
                >
                  {info.subtitle}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Collapsible More Options (Region, Custom Peak Sun Hours, Loss %, Battery Type, Panel Wattage) */}
      <div
        className="rounded-2xl border"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)',
          boxShadow: 'var(--card-shadow)',
        }}
      >
        <button
          type="button"
          onClick={() => setOptionsOpen((v) => !v)}
          className="flex min-h-[50px] w-full cursor-pointer items-center justify-between px-4 text-left"
        >
          <span
            className="flex items-center gap-2 text-[14px] font-semibold"
            style={{ color: 'var(--text-primary)' }}
          >
            <Settings2 className="h-4 w-4" style={{ color: 'var(--text-muted)' }} />
            {optionsOpen ? t.common.hideOptions : t.common.moreOptions}
          </span>
          <span className="flex items-center gap-2 text-[12px]" style={{ color: 'var(--text-muted)' }}>
            <span>
              {calc.selectedPanelWatts}W • {sunHoursUsed}h sun • -{lossPercentUsed}% loss
            </span>
            {optionsOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </span>
        </button>

        {optionsOpen && (
          <div
            className="space-y-4 border-t p-4"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            <div className="grid gap-4 sm:grid-cols-3">
              {/* Sunlight region */}
              <label className="block space-y-1.5">
                <span
                  className="text-[12px] font-semibold"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {t.calc.regionLabel}
                </span>
                <select
                  value={calc.regionPreset}
                  onChange={(e) =>
                    dispatch({
                      type: 'UPDATE_CALCULATOR',
                      patch: { regionPreset: e.target.value as RegionPreset },
                    })
                  }
                  className="min-h-[44px] w-full rounded-xl border px-3 text-[13px] font-medium"
                  style={{
                    backgroundColor: 'var(--bg-surface-muted)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-primary)',
                  }}
                >
                  {(Object.keys(REGION_PRESETS) as RegionPreset[]).map((key) => (
                    <option key={key} value={key}>
                      {getLocalized(REGION_PRESETS[key].label, state.language)}
                      {key !== 'custom' ? ` (${REGION_PRESETS[key].sunHours}h)` : ''}
                    </option>
                  ))}
                </select>
              </label>

              {/* Battery type */}
              <label className="block space-y-1.5">
                <span
                  className="text-[12px] font-semibold"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {t.calc.batteryTypeLabel}
                </span>
                <select
                  value={calc.batteryType}
                  disabled={calc.topology === 'on-grid'}
                  onChange={(e) =>
                    dispatch({
                      type: 'UPDATE_CALCULATOR',
                      patch: { batteryType: e.target.value as BatteryType },
                    })
                  }
                  className="min-h-[44px] w-full rounded-xl border px-3 text-[13px] font-medium disabled:opacity-50"
                  style={{
                    backgroundColor: 'var(--bg-surface-muted)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-primary)',
                  }}
                >
                  <option value="lead_acid">{t.calc.batteryTypes.lead_acid}</option>
                  <option value="lithium">{t.calc.batteryTypes.lithium}</option>
                </select>
              </label>

              {/* Panel Wattage */}
              <div className="space-y-1.5">
                <span
                  className="block text-[12px] font-semibold"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {t.calc.panelWattLabel}
                </span>
                <div className="grid grid-cols-3 gap-1.5">
                  {PANEL_WATT_OPTIONS.map((w) => {
                    const active = calc.selectedPanelWatts === w;
                    return (
                      <button
                        key={w}
                        type="button"
                        onClick={() =>
                          dispatch({ type: 'UPDATE_CALCULATOR', patch: { selectedPanelWatts: w } })
                        }
                        className="min-h-[44px] cursor-pointer rounded-xl border text-[13px] font-bold transition-colors"
                        style={{
                          backgroundColor: active ? 'var(--pill-amber-bg)' : 'var(--bg-surface-muted)',
                          borderColor: active ? 'var(--accent-amber)' : 'var(--border-subtle)',
                          color: active ? 'var(--pill-amber-text)' : 'var(--text-primary)',
                        }}
                      >
                        {w}W
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Custom Peak Sun Hours + Solar Generation Loss % */}
            <div
              className="grid gap-4 rounded-xl border p-3.5 sm:grid-cols-2"
              style={{
                backgroundColor: 'var(--bg-surface-muted)',
                borderColor: 'var(--border-subtle)',
              }}
            >
              <label className="block space-y-1">
                <span
                  className="flex items-center justify-between text-[12px] font-semibold"
                  style={{ color: 'var(--text-primary)' }}
                >
                  <span className="flex items-center gap-1.5">
                    <Sun className="h-4 w-4" style={{ color: 'var(--accent-amber)' }} />
                    {t.calc.customSunHoursLabel}
                  </span>
                  <span className="font-bold tabular-nums" style={{ color: 'var(--accent-amber)' }}>
                    {sunHoursUsed.toFixed(1)} h
                  </span>
                </span>
                <input
                  type="range"
                  min={2.0}
                  max={7.0}
                  step={0.1}
                  value={sunHoursUsed}
                  onChange={(e) =>
                    dispatch({
                      type: 'UPDATE_CALCULATOR',
                      patch: {
                        regionPreset: 'custom',
                        customSunHours: Number(e.target.value),
                      },
                    })
                  }
                  className="w-full accent-amber-500"
                />
                <span className="block text-[11px]" style={{ color: 'var(--text-muted)' }}>
                  {t.calc.customSunHoursHint}
                </span>
              </label>

              <label className="block space-y-1">
                <span
                  className="flex items-center justify-between text-[12px] font-semibold"
                  style={{ color: 'var(--text-primary)' }}
                >
                  <span>{t.calc.lossPercentLabel}</span>
                  <span className="font-bold tabular-nums" style={{ color: 'var(--accent-rose)' }}>
                    {lossPercentUsed}%
                  </span>
                </span>
                <input
                  type="range"
                  min={5}
                  max={45}
                  step={1}
                  value={lossPercentUsed}
                  onChange={(e) =>
                    dispatch({
                      type: 'UPDATE_CALCULATOR',
                      patch: { customLossPercent: Number(e.target.value) },
                    })
                  }
                  className="w-full accent-emerald-600"
                />
                <span className="block text-[11px]" style={{ color: 'var(--text-muted)' }}>
                  {t.calc.lossPercentHint}
                </span>
              </label>
            </div>
          </div>
        )}
      </div>

      {/* Grouped Appliance Cards */}
      <div className="space-y-5">
        {CATEGORY_ORDER.map((category) => {
          const items = APPLIANCE_CATALOG.filter((a) => a.category === category);
          return (
            <div key={category} className="space-y-2.5">
              <h3
                className="px-0.5 text-[13px] font-bold tracking-wider uppercase"
                style={{ color: 'var(--text-muted)' }}
              >
                {t.calc.categories[category]}
              </h3>
              <div className="space-y-2.5">
                {items.map((item) =>
                  renderApplianceCard({
                    id: item.id,
                    name: getLocalized(item.name, state.language),
                    subtitle: getLocalized(item.subtitle, state.language),
                    defaultWatts: item.defaultWatts,
                    surgeFactor: item.surgeFactor,
                    defaultDayHours: item.defaultDayHours,
                    defaultNightHours: item.defaultNightHours,
                  }),
                )}
              </div>
            </div>
          );
        })}

        {/* Custom Appliances Section */}
        <div className="space-y-2.5">
          <h3
            className="px-0.5 text-[13px] font-bold tracking-wider uppercase"
            style={{ color: 'var(--text-muted)' }}
          >
            {t.calc.categories.custom}
          </h3>

          {customAppliances.length > 0 && (
            <div className="space-y-2.5">
              {customAppliances.map((c) =>
                renderApplianceCard({
                  id: c.id,
                  name: c.name,
                  subtitle: `${c.watts}W custom appliance`,
                  defaultWatts: c.watts,
                  surgeFactor: c.surgeFactor,
                  defaultDayHours: c.defaultDayHours,
                  defaultNightHours: c.defaultNightHours,
                  isCustom: true,
                }),
              )}
            </div>
          )}

          {/* Add Custom Appliance Form + Info Bar */}
          <form
            onSubmit={handleAddCustom}
            className="space-y-3 rounded-2xl border p-4"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
              boxShadow: 'var(--card-shadow)',
            }}
          >
            <h4
              className="flex items-center gap-2 text-[15px] font-bold"
              style={{ color: 'var(--text-primary)' }}
            >
              <Plus className="h-4 w-4" style={{ color: 'var(--accent-emerald)' }} />
              {t.calc.customSectionTitle}
            </h4>

            {/* Helpful Info Bar for entering Watts */}
            <div
              className="flex items-start gap-2 rounded-xl border p-3 text-[12px]"
              style={{
                backgroundColor: 'var(--pill-indigo-bg)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--pill-indigo-text)',
              }}
            >
              <Info className="mt-0.5 h-4 w-4 shrink-0" />
              <p className="leading-snug">{t.calc.customInfoTip}</p>
            </div>

            <div className="grid gap-2.5 sm:grid-cols-12">
              <label className="block space-y-1 sm:col-span-4">
                <span className="text-[11px] font-semibold" style={{ color: 'var(--text-secondary)' }}>
                  {t.calc.customNameLabel}
                </span>
                <input
                  type="text"
                  required
                  placeholder={t.calc.customNamePlaceholder}
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  className="min-h-[44px] w-full rounded-xl border px-3 text-[14px]"
                  style={{
                    backgroundColor: 'var(--bg-surface-muted)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-primary)',
                  }}
                />
              </label>

              <label className="block space-y-1 sm:col-span-2">
                <span className="text-[11px] font-semibold" style={{ color: 'var(--text-secondary)' }}>
                  {t.calc.customWattsLabel}
                </span>
                <input
                  type="number"
                  min={1}
                  max={15000}
                  value={customWatts}
                  onChange={(e) => setCustomWatts(e.target.value)}
                  className="min-h-[44px] w-full rounded-xl border px-3 text-[14px] font-bold tabular-nums"
                  style={{
                    backgroundColor: 'var(--bg-surface-muted)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-primary)',
                  }}
                />
              </label>

              <label className="block space-y-1 sm:col-span-2">
                <span className="text-[11px] font-semibold" style={{ color: 'var(--text-secondary)' }}>
                  {t.calc.customDayLabel}
                </span>
                <input
                  type="number"
                  min={0}
                  max={24}
                  step={0.5}
                  value={customDay}
                  onChange={(e) => setCustomDay(e.target.value)}
                  className="min-h-[44px] w-full rounded-xl border px-3 text-[14px] font-bold tabular-nums"
                  style={{
                    backgroundColor: 'var(--bg-surface-muted)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-primary)',
                  }}
                />
              </label>

              <label className="block space-y-1 sm:col-span-2">
                <span className="text-[11px] font-semibold" style={{ color: 'var(--text-secondary)' }}>
                  {t.calc.customNightLabel}
                </span>
                <input
                  type="number"
                  min={0}
                  max={24}
                  step={0.5}
                  value={customNight}
                  onChange={(e) => setCustomNight(e.target.value)}
                  className="min-h-[44px] w-full rounded-xl border px-3 text-[14px] font-bold tabular-nums"
                  style={{
                    backgroundColor: 'var(--bg-surface-muted)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-primary)',
                  }}
                />
              </label>

              <label className="block space-y-1 sm:col-span-2">
                <span className="text-[11px] font-semibold" style={{ color: 'var(--text-secondary)' }}>
                  {t.calc.surgeBadge}
                </span>
                <select
                  value={customSurge}
                  onChange={(e) => setCustomSurge(e.target.value)}
                  className="min-h-[44px] w-full rounded-xl border px-2 text-[13px] font-semibold"
                  style={{
                    backgroundColor: 'var(--bg-surface-muted)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-primary)',
                  }}
                >
                  <option value="1">1× Normal</option>
                  <option value="1.5">1.5× Motor</option>
                  <option value="2">2× Pump</option>
                </select>
              </label>
            </div>

            <button
              type="submit"
              className="flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-4 text-[14px] font-bold transition-transform active:scale-[0.99]"
              style={{ backgroundColor: 'var(--accent-emerald)', color: '#FFFFFF' }}
            >
              <Plus className="h-4 w-4" />
              <span>{t.calc.customAddBtn}</span>
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
