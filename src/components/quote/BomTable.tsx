import { RotateCcw } from 'lucide-react';
import { formatINR } from '../../engine/solarMath';
import { getLocalized } from '../../i18n';
import { useAppStore } from '../../store/useAppStore';
import type { BomItemKey, BomLineItem } from '../../types/quote';

interface BomTableProps {
  items: BomLineItem[];
  totalINR: number;
  onRateChange: (key: BomItemKey, rate: number) => void;
  onResetRates: () => void;
  hasOverrides: boolean;
}

export function BomTable({
  items,
  totalINR,
  onRateChange,
  onResetRates,
  hasOverrides,
}: BomTableProps) {
  const { state, t } = useAppStore();

  return (
    <div
      className="overflow-hidden rounded-2xl border"
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderColor: 'var(--border-subtle)',
        boxShadow: 'var(--card-shadow)',
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b p-4" style={{ borderColor: 'var(--border-subtle)' }}>
        <div>
          <h3 className="text-[16px] font-bold" style={{ color: 'var(--text-primary)' }}>
            {t.quote.bomTitle}
          </h3>
          <p className="mt-0.5 text-[12px]" style={{ color: 'var(--text-muted)' }}>
            {t.quote.bomSubtitle}
          </p>
        </div>
        {hasOverrides && (
          <button
            type="button"
            onClick={onResetRates}
            className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-xl border px-3 text-[12px] font-semibold"
            style={{
              backgroundColor: 'var(--bg-surface-muted)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)',
            }}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>{t.quote.resetRates}</span>
          </button>
        )}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[520px] border-collapse text-left">
          <thead>
            <tr
              className="text-[11px] font-bold tracking-wider uppercase"
              style={{
                backgroundColor: 'var(--bg-surface-muted)',
                color: 'var(--text-muted)',
              }}
            >
              <th className="px-4 py-2.5">{t.quote.bomHeaders.item}</th>
              <th className="px-3 py-2.5 text-right">{t.quote.bomHeaders.qty}</th>
              <th className="px-3 py-2.5 text-right">{t.quote.bomHeaders.rate}</th>
              <th className="px-4 py-2.5 text-right">{t.quote.bomHeaders.total}</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => {
              const rowTotal = Math.round(item.quantity * item.unitRateINR);
              return (
                <tr
                  key={item.key}
                  className="border-t text-[13px]"
                  style={{ borderColor: 'var(--border-subtle)' }}
                >
                  <td
                    className="px-4 py-3 font-medium"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    {getLocalized(item.label, state.language)}
                  </td>
                  <td
                    className="px-3 py-3 text-right whitespace-nowrap tabular-nums"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    {item.quantity} {getLocalized(item.unit, state.language)}
                  </td>
                  <td className="px-3 py-2 text-right">
                    <input
                      type="number"
                      min={0}
                      value={item.unitRateINR}
                      aria-label={`${getLocalized(item.label, state.language)} rate`}
                      onChange={(e) => {
                        const val = Math.max(0, Number(e.target.value) || 0);
                        onRateChange(item.key, val);
                      }}
                      className="min-h-[40px] w-24 rounded-lg border px-2 text-right text-[13px] font-semibold tabular-nums"
                      style={{
                        backgroundColor: 'var(--bg-surface-muted)',
                        borderColor: 'var(--border-subtle)',
                        color: 'var(--text-primary)',
                      }}
                    />
                  </td>
                  <td
                    className="px-4 py-3 text-right font-bold whitespace-nowrap tabular-nums"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    {formatINR(rowTotal)}
                  </td>
                </tr>
              );
            })}
          </tbody>
          <tfoot>
            <tr
              className="border-t-2"
              style={{
                backgroundColor: 'var(--pill-emerald-bg)',
                borderColor: 'var(--accent-emerald)',
              }}
            >
              <td
                colSpan={3}
                className="px-4 py-3 text-[14px] font-bold"
                style={{ color: 'var(--pill-emerald-text)' }}
              >
                {t.quote.bomTotalLabel}
              </td>
              <td
                className="px-4 py-3 text-right text-[18px] font-bold tabular-nums"
                style={{ color: 'var(--pill-emerald-text)' }}
              >
                {formatINR(totalINR)}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}
