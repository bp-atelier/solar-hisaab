import { useMemo, useState } from 'react';
import { Check, Cable } from 'lucide-react';
import { evaluateDiagram } from '../../engine/diagramRules';
import { useAppStore } from '../../store/useAppStore';
import { DiagramControls } from './DiagramControls';
import { RiskBanner } from './RiskBanner';
import { SolarHouseSVG } from './SolarHouseSVG';

export function LayoutTab() {
  const { state, t, dispatch } = useAppStore();
  const [synced, setSynced] = useState(false);

  const metrics = useMemo(
    () => evaluateDiagram(state.diagramState),
    [state.diagramState],
  );

  const handleSyncToQuote = () => {
    dispatch({
      type: 'UPDATE_QUOTE',
      patch: {
        dcCableMeters: metrics.dcCableMeters,
        acCableMeters: metrics.acCableMeters,
      },
    });
    setSynced(true);
    window.setTimeout(() => setSynced(false), 1800);
  };

  return (
    <section className="space-y-4">
      <div className="px-0.5">
        <h2
          className="text-[22px] font-bold sm:text-[24px]"
          style={{ color: 'var(--text-primary)' }}
        >
          {t.diagram.heading}
        </h2>
        <p className="mt-1 text-[14px]" style={{ color: 'var(--text-secondary)' }}>
          {t.diagram.subheading}
        </p>
      </div>

      {/* Main 2D House SVG */}
      <div
        className="overflow-hidden rounded-2xl border p-2 sm:p-3"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)',
          boxShadow: 'var(--card-shadow)',
        }}
      >
        <SolarHouseSVG diagram={state.diagramState} metrics={metrics} />

        {/* Wire color legend */}
        <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 px-1 text-[11px] font-semibold" style={{ color: 'var(--text-secondary)' }}>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-5 rounded-full" style={{ backgroundColor: '#F59E0B' }} />
            {t.diagram.legendDc}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-5 rounded-full" style={{ backgroundColor: '#14B8A6' }} />
            {t.diagram.legendAc}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-5 rounded-full" style={{ backgroundColor: '#6366F1' }} />
            {t.diagram.legendGridImport}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-5 rounded-full" style={{ backgroundColor: '#10B981' }} />
            {t.diagram.legendGridExport}
          </span>
        </div>
      </div>

      {/* Metrics Strip + Sync Button */}
      <div className="grid gap-2.5 sm:grid-cols-4">
        <div
          className="rounded-2xl border p-3"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <span className="text-[11px] font-semibold" style={{ color: 'var(--text-muted)' }}>
            {t.diagram.dcWireLabel}
          </span>
          <p className="mt-0.5 text-[18px] font-bold" style={{ color: 'var(--accent-amber)' }}>
            ~{metrics.dcCableMeters} {t.common.meters}
          </p>
        </div>

        <div
          className="rounded-2xl border p-3"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <span className="text-[11px] font-semibold" style={{ color: 'var(--text-muted)' }}>
            {t.diagram.acWireLabel}
          </span>
          <p className="mt-0.5 text-[18px] font-bold" style={{ color: 'var(--accent-teal)' }}>
            ~{metrics.acCableMeters} {t.common.meters}
          </p>
        </div>

        <div
          className="rounded-2xl border p-3"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <span className="text-[11px] font-semibold" style={{ color: 'var(--text-muted)' }}>
            {t.diagram.areaLabel}
          </span>
          <p
            className="mt-0.5 text-[18px] font-bold"
            style={{
              color: metrics.roofCapacityWarning ? 'var(--accent-rose)' : 'var(--text-primary)',
            }}
          >
            ~{metrics.requiredAreaSqFt} {t.common.sqFt}
          </p>
        </div>

        <button
          type="button"
          onClick={handleSyncToQuote}
          className="flex min-h-[56px] cursor-pointer items-center justify-center gap-2 rounded-2xl px-3 text-[13px] font-bold transition-transform active:scale-[0.98]"
          style={{
            backgroundColor: synced ? 'var(--accent-emerald)' : 'var(--accent-teal)',
            color: '#FFFFFF',
          }}
        >
          {synced ? <Check className="h-4 w-4 shrink-0" /> : <Cable className="h-4 w-4 shrink-0" />}
          <span className="leading-tight">
            {synced ? t.diagram.syncedBadge : t.diagram.syncToQuote}
          </span>
        </button>
      </div>

      {/* Airflow & Heat / Capacity / Drop Alerts */}
      <RiskBanner metrics={metrics} />

      {/* Interactive Controls */}
      <DiagramControls />
    </section>
  );
}
