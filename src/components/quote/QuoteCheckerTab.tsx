import { useMemo, useRef, useState } from 'react';
import { Check, Copy, Download, Info, Upload } from 'lucide-react';
import { buildBomItems, evaluateQuoteAudit } from '../../engine/quoteAudit';
import { formatINR } from '../../engine/solarMath';
import { useAppStore, type AppState } from '../../store/useAppStore';
import type { BomItemKey } from '../../types/quote';
import { AuditVerdictCard } from './AuditVerdictCard';
import { BomTable } from './BomTable';

export function QuoteCheckerTab() {
  const { state, sizing, t, dispatch } = useAppStore();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [importMsg, setImportMsg] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const [copied, setCopied] = useState(false);

  const q = state.quoteState;

  const bomItems = useMemo(
    () => buildBomItems(state.calculatorState, sizing, q),
    [state.calculatorState, sizing, q],
  );

  const audit = useMemo(
    () => evaluateQuoteAudit(bomItems, sizing, q),
    [bomItems, sizing, q],
  );

  const handleRateChange = (key: BomItemKey, rate: number) => {
    dispatch({
      type: 'UPDATE_QUOTE',
      patch: {
        rateOverrides: {
          ...q.rateOverrides,
          [key]: rate,
        },
      },
    });
  };

  const handleResetRates = () => {
    dispatch({ type: 'UPDATE_QUOTE', patch: { rateOverrides: {} } });
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `solar-hisaab-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJson = async (file: File | null) => {
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as Partial<AppState>;
      if (!parsed || typeof parsed !== 'object' || (!parsed.calculatorState && !parsed.quoteState)) {
        throw new Error('Invalid format');
      }
      dispatch({ type: 'IMPORT_STATE', state: parsed });
      setImportMsg({ kind: 'ok', text: t.quote.importSuccess });
    } catch {
      setImportMsg({ kind: 'err', text: t.quote.importError });
    }
    window.setTimeout(() => setImportMsg(null), 3200);
  };

  const handleCopyAudit = async () => {
    const text =
      state.language === 'hi'
        ? `सोलर हिसाब कोटेशन जांच:\n• आपकी ज़रूरत: ${audit.calculatedKw} kW\n• सही BOM अनुमान: ${formatINR(audit.bomTotalINR)}\n• वेंडर साइज़: ${q.vendorSystemKw || '-'} kW\n• वेंडर कोटेशन: ${q.vendorQuoteINR ? formatINR(q.vendorQuoteINR) : '-'}\n• नतीजा: ${t.quote.verdicts[audit.verdict].title}`
        : `Solar Hisaab Quote Audit:\n• Your Need: ${audit.calculatedKw} kW\n• Fair BOM Estimate: ${formatINR(audit.bomTotalINR)}\n• Vendor Pitch: ${q.vendorSystemKw || '-'} kW\n• Vendor Quote: ${q.vendorQuoteINR ? formatINR(q.vendorQuoteINR) : '-'}\n• Verdict: ${t.quote.verdicts[audit.verdict].title}`;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Fallback ignored if clipboard blocked
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <section className="space-y-4">
      <div className="px-0.5">
        <h2
          className="text-[22px] font-bold sm:text-[24px]"
          style={{ color: 'var(--text-primary)' }}
        >
          {t.quote.heading}
        </h2>
        <p className="mt-1 text-[14px]" style={{ color: 'var(--text-secondary)' }}>
          {t.quote.subheading}
        </p>
      </div>

      {/* Two-column comparison on desktop */}
      <div className="grid gap-4 lg:grid-cols-12">
        {/* Left: Vendor inputs */}
        <div
          className="space-y-3 rounded-2xl border p-4 lg:col-span-5"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
            boxShadow: 'var(--card-shadow)',
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-[16px] font-bold" style={{ color: 'var(--text-primary)' }}>
              {t.quote.vendorSectionTitle}
            </h3>
            <span
              className="shrink-0 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[11px] font-bold"
              style={{
                backgroundColor: 'var(--pill-teal-bg)',
                color: 'var(--pill-teal-text)',
              }}
            >
              {t.quote.yourNeedLabel}: {sizing.systemKw} kW
            </span>
          </div>

          <label className="block space-y-1">
            <span className="text-[12px] font-semibold" style={{ color: 'var(--text-secondary)' }}>
              {t.quote.vendorKwLabel}
            </span>
            <input
              type="number"
              min={0}
              step={0.1}
              placeholder="e.g. 5"
              value={q.vendorSystemKw || ''}
              onChange={(e) =>
                dispatch({
                  type: 'UPDATE_QUOTE',
                  patch: { vendorSystemKw: Math.max(0, Number(e.target.value) || 0) },
                })
              }
              className="min-h-[48px] w-full rounded-xl border px-3.5 text-[16px] font-bold tabular-nums"
              style={{
                backgroundColor: 'var(--bg-surface-muted)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            />
          </label>

          <label className="block space-y-1">
            <span className="text-[12px] font-semibold" style={{ color: 'var(--text-secondary)' }}>
              {t.quote.vendorPriceLabel}
            </span>
            <input
              type="number"
              min={0}
              step={1000}
              placeholder="e.g. 340000"
              value={q.vendorQuoteINR || ''}
              onChange={(e) =>
                dispatch({
                  type: 'UPDATE_QUOTE',
                  patch: { vendorQuoteINR: Math.max(0, Number(e.target.value) || 0) },
                })
              }
              className="min-h-[48px] w-full rounded-xl border px-3.5 text-[16px] font-bold tabular-nums"
              style={{
                backgroundColor: 'var(--bg-surface-muted)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            />
          </label>

          {/* PM Surya Ghar Subsidy Awareness Note (always visible by default) */}
          <div
            className="flex flex-col gap-2 rounded-xl border p-3 text-[12px]"
            style={{
              backgroundColor: 'var(--pill-indigo-bg)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--pill-indigo-text)',
            }}
          >
            <div className="flex items-start gap-2">
              <Info className="mt-0.5 h-4 w-4 shrink-0" />
              <p className="leading-snug">{t.quote.subsidyNote}</p>
            </div>
            <button
              type="button"
              onClick={() => dispatch({ type: 'SET_TAB', tab: 'wiki' })}
              className="self-start rounded-lg px-2.5 py-1 text-[11px] font-bold underline underline-offset-2 transition-opacity hover:opacity-80 cursor-pointer"
              style={{ color: 'var(--pill-indigo-text)' }}
            >
              {state.language === 'hi' ? 'विकी में पूरी योजनाएं देखें →' : 'Read full 2026 schemes in Wiki →'}
            </button>
          </div>
        </div>

        {/* Right: Audit Verdict Card */}
        <div className="lg:col-span-7">
          <AuditVerdictCard audit={audit} vendorKw={q.vendorSystemKw} />
        </div>
      </div>

      {/* Editable BOM Table */}
      <BomTable
        items={bomItems}
        totalINR={audit.bomTotalINR}
        onRateChange={handleRateChange}
        onResetRates={handleResetRates}
        hasOverrides={Object.keys(q.rateOverrides ?? {}).length > 0}
      />

      {/* Offline Backup & Share */}
      <div
        className="space-y-3 rounded-2xl border p-4"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)',
          boxShadow: 'var(--card-shadow)',
        }}
      >
        <h3 className="text-[14px] font-bold" style={{ color: 'var(--text-primary)' }}>
          {t.quote.portabilityTitle}
        </h3>
        <div className="grid gap-2 sm:grid-cols-3">
          <button
            type="button"
            onClick={handleCopyAudit}
            className="flex min-h-[46px] cursor-pointer items-center justify-center gap-2 rounded-xl border px-3 text-[13px] font-bold"
            style={{
              backgroundColor: copied ? 'var(--pill-emerald-bg)' : 'var(--bg-surface-muted)',
              borderColor: copied ? 'var(--accent-emerald)' : 'var(--border-subtle)',
              color: copied ? 'var(--pill-emerald-text)' : 'var(--text-primary)',
            }}
          >
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            <span>{copied ? t.quote.copiedWa : t.quote.copyWa}</span>
          </button>

          <button
            type="button"
            onClick={handleExportJson}
            className="flex min-h-[46px] cursor-pointer items-center justify-center gap-2 rounded-xl px-3 text-[13px] font-bold"
            style={{ backgroundColor: 'var(--accent-teal)', color: '#FFFFFF' }}
          >
            <Download className="h-4 w-4" />
            <span>{t.quote.exportJson}</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex min-h-[46px] cursor-pointer items-center justify-center gap-2 rounded-xl border px-3 text-[13px] font-bold"
            style={{
              backgroundColor: 'var(--bg-surface-muted)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)',
            }}
          >
            <Upload className="h-4 w-4" />
            <span>{t.quote.importJson}</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={(e) => {
              void handleImportJson(e.target.files?.[0] ?? null);
              e.target.value = '';
            }}
          />
        </div>

        {importMsg && (
          <p
            className="text-[12px] font-semibold"
            style={{
              color: importMsg.kind === 'ok' ? 'var(--accent-emerald)' : 'var(--accent-rose)',
            }}
          >
            {importMsg.text}
          </p>
        )}
      </div>
    </section>
  );
}
