import { useState } from 'react';
import {
  ArrowRight,
  BatteryCharging,
  Check,
  Copy,
  FileSearch,
  Home,
  Sun,
  Zap,
} from 'lucide-react';
import { formatINR, formatWhatsAppSummary } from '../../engine/solarMath';
import { useAppStore } from '../../store/useAppStore';
import { PillBadge } from '../ui/PillBadge';
import { ReadAloudButton } from '../ui/ReadAloudButton';

export function ResultSummaryBanner() {
  const { state, sizing, t, dispatch } = useAppStore();
  const [copied, setCopied] = useState(false);

  if (sizing.panelCount <= 0) {
    return (
      <div
        className="rounded-2xl border border-dashed p-5 text-center"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-strong)',
        }}
      >
        <p className="text-[16px] font-bold" style={{ color: 'var(--text-primary)' }}>
          {t.calc.emptyTitle}
        </p>
        <p className="mt-1 text-[13px]" style={{ color: 'var(--text-muted)' }}>
          {t.calc.emptySub}
        </p>
      </div>
    );
  }

  const speechText = t.calc.speechSummary(
    sizing.panelCount,
    sizing.panelWatts,
    sizing.batteryCount,
    sizing.inverterKva,
    formatINR(sizing.estimatedLowINR),
    formatINR(sizing.estimatedHighINR),
  );

  const handleCopyWhatsApp = async () => {
    const text = formatWhatsAppSummary(state.calculatorState, sizing, state.language);
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div
      className="rounded-2xl border p-4 sm:p-5"
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderColor: 'var(--accent-emerald)',
        boxShadow: 'var(--card-shadow)',
      }}
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <PillBadge tone="emerald">{t.calc.resultKicker}</PillBadge>
          <p
            className="mt-2 text-[20px] leading-snug font-bold sm:text-[22px]"
            style={{ color: 'var(--text-primary)' }}
          >
            {sizing.panelCount} {t.calc.solarPlates} ({sizing.panelWatts}W)
            {sizing.batteryCount > 0 ? ` + ${sizing.batteryCount} ${t.calc.batteries}` : ''}
            {` + 1 ${t.calc.inverter} (${sizing.inverterKva} kVA)`}
          </p>
        </div>
        <ReadAloudButton text={speechText} />
      </div>

      {/* Key physical chips */}
      <div className="mt-3.5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <div
          className="rounded-xl p-2.5"
          style={{ backgroundColor: 'var(--pill-amber-bg)' }}
        >
          <div className="flex items-center gap-1.5 text-[11px] font-semibold" style={{ color: 'var(--pill-amber-text)' }}>
            <Sun className="h-3.5 w-3.5" />
            {t.calc.solarPlates}
          </div>
          <p className="mt-0.5 text-[16px] font-bold" style={{ color: 'var(--pill-amber-text)' }}>
            {sizing.systemKw} kW
          </p>
        </div>

        <div
          className="rounded-xl p-2.5"
          style={{ backgroundColor: 'var(--pill-emerald-bg)' }}
        >
          <div className="flex items-center gap-1.5 text-[11px] font-semibold" style={{ color: 'var(--pill-emerald-text)' }}>
            <BatteryCharging className="h-3.5 w-3.5" />
            {t.calc.systemVolt}
          </div>
          <p className="mt-0.5 text-[16px] font-bold" style={{ color: 'var(--pill-emerald-text)' }}>
            {sizing.batteryCount > 0
              ? `${sizing.batteryCount} × ${sizing.systemVoltage}V`
              : '0 (On-Grid)'}
          </p>
        </div>

        <div
          className="rounded-xl p-2.5"
          style={{ backgroundColor: 'var(--pill-indigo-bg)' }}
        >
          <div className="flex items-center gap-1.5 text-[11px] font-semibold" style={{ color: 'var(--pill-indigo-text)' }}>
            <Zap className="h-3.5 w-3.5" />
            {t.calc.peakLoad}
          </div>
          <p className="mt-0.5 text-[16px] font-bold" style={{ color: 'var(--pill-indigo-text)' }}>
            {sizing.peakLoadW} W
          </p>
        </div>

        <div
          className="rounded-xl p-2.5"
          style={{ backgroundColor: 'var(--pill-teal-bg)' }}
        >
          <div className="flex items-center gap-1.5 text-[11px] font-semibold" style={{ color: 'var(--pill-teal-text)' }}>
            <Sun className="h-3.5 w-3.5" />
            {t.calc.dailyUsage}
          </div>
          <p className="mt-0.5 text-[16px] font-bold" style={{ color: 'var(--pill-teal-text)' }}>
            {(sizing.dailyWh / 1000).toFixed(1)} {t.common.unitsKwh}
          </p>
        </div>
      </div>

      {/* Cost range row */}
      <div
        className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5"
        style={{
          backgroundColor: 'var(--bg-surface-muted)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <span className="text-[13px] font-semibold" style={{ color: 'var(--text-secondary)' }}>
          {t.calc.estCostRange}
        </span>
        <span className="text-[18px] font-bold tabular-nums" style={{ color: 'var(--text-primary)' }}>
          {formatINR(sizing.estimatedLowINR)} – {formatINR(sizing.estimatedHighINR)}
        </span>
      </div>

      {/* CTAs */}
      <div className="mt-3.5 grid gap-2 sm:grid-cols-3">
        <button
          type="button"
          onClick={() => dispatch({ type: 'SYNC_CALC_TO_DIAGRAM', switchTab: true })}
          className="flex min-h-[46px] cursor-pointer items-center justify-center gap-2 rounded-xl px-3.5 text-[13px] font-bold transition-transform active:scale-[0.98]"
          style={{ backgroundColor: 'var(--accent-teal)', color: '#FFFFFF' }}
        >
          <Home className="h-4 w-4 shrink-0" />
          <span className="truncate">{t.calc.ctaLayout}</span>
        </button>

        <button
          type="button"
          onClick={() => dispatch({ type: 'SYNC_CALC_TO_QUOTE', switchTab: true })}
          className="flex min-h-[46px] cursor-pointer items-center justify-center gap-2 rounded-xl px-3.5 text-[13px] font-bold transition-transform active:scale-[0.98]"
          style={{ backgroundColor: 'var(--accent-emerald)', color: '#FFFFFF' }}
        >
          <FileSearch className="h-4 w-4 shrink-0" />
          <span className="truncate">{t.calc.ctaQuote}</span>
        </button>

        <button
          type="button"
          onClick={handleCopyWhatsApp}
          className="flex min-h-[46px] cursor-pointer items-center justify-center gap-2 rounded-xl border px-3.5 text-[13px] font-bold transition-colors active:scale-[0.98]"
          style={{
            backgroundColor: copied ? 'var(--pill-emerald-bg)' : 'var(--bg-surface)',
            borderColor: copied ? 'var(--accent-emerald)' : 'var(--border-strong)',
            color: copied ? 'var(--pill-emerald-text)' : 'var(--text-primary)',
          }}
        >
          {copied ? <Check className="h-4 w-4 shrink-0" /> : <Copy className="h-4 w-4 shrink-0" />}
          <span className="truncate">{copied ? t.calc.copiedWa : t.calc.ctaCopyWa}</span>
          {!copied && <ArrowRight className="hidden h-3.5 w-3.5 sm:inline" />}
        </button>
      </div>
    </div>
  );
}
