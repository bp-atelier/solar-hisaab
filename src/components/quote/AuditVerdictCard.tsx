import { AlertTriangle, CheckCircle2, Info, ShieldAlert } from 'lucide-react';
import { formatINR } from '../../engine/solarMath';
import { useAppStore } from '../../store/useAppStore';
import type { QuoteAuditResult } from '../../types/quote';

interface AuditVerdictCardProps {
  audit: QuoteAuditResult;
  vendorKw: number;
}

export function AuditVerdictCard({ audit, vendorKw }: AuditVerdictCardProps) {
  const { t } = useAppStore();

  const styleMap = {
    empty: {
      bg: 'var(--bg-surface-muted)',
      border: 'var(--border-subtle)',
      text: 'var(--text-primary)',
      sub: 'var(--text-secondary)',
      Icon: Info,
    },
    fair: {
      bg: 'var(--pill-emerald-bg)',
      border: 'var(--accent-emerald)',
      text: 'var(--pill-emerald-text)',
      sub: 'var(--pill-emerald-text)',
      Icon: CheckCircle2,
    },
    caution: {
      bg: 'var(--pill-amber-bg)',
      border: 'var(--accent-amber)',
      text: 'var(--pill-amber-text)',
      sub: 'var(--pill-amber-text)',
      Icon: AlertTriangle,
    },
    flagged: {
      bg: 'var(--pill-rose-bg)',
      border: 'var(--accent-rose)',
      text: 'var(--pill-rose-text)',
      sub: 'var(--pill-rose-text)',
      Icon: ShieldAlert,
    },
  } as const;

  const s = styleMap[audit.verdict];
  const StatusIcon = s.Icon;
  const copy = t.quote.verdicts[audit.verdict];

  return (
    <div className="space-y-2.5">
      <div
        className="flex items-start gap-3 rounded-2xl border p-4"
        style={{ backgroundColor: s.bg, borderColor: s.border }}
      >
        <StatusIcon className="mt-0.5 h-6 w-6 shrink-0" style={{ color: s.text }} />
        <div className="min-w-0">
          <h3 className="text-[16px] font-bold" style={{ color: s.text }}>
            {copy.title}
          </h3>
          <p className="mt-1 text-[13px] leading-snug" style={{ color: s.sub }}>
            {copy.body}
          </p>
        </div>
      </div>

      {audit.oversizeFlag && (
        <div
          className="rounded-2xl border p-3.5"
          style={{
            backgroundColor: 'var(--pill-amber-bg)',
            borderColor: 'var(--accent-amber)',
            color: 'var(--pill-amber-text)',
          }}
        >
          <p className="text-[14px] font-bold">{t.quote.oversizeTitle}</p>
          <p className="mt-0.5 text-[13px] leading-snug">
            {t.quote.oversizeBody(
              vendorKw,
              audit.calculatedKw,
              formatINR(audit.estimatedExtraKwCostINR),
            )}
          </p>
        </div>
      )}

      {audit.priceInflationFlag && (
        <div
          className="rounded-2xl border p-3.5"
          style={{
            backgroundColor: 'var(--pill-rose-bg)',
            borderColor: 'var(--accent-rose)',
            color: 'var(--pill-rose-text)',
          }}
        >
          <p className="text-[14px] font-bold">{t.quote.inflationTitle}</p>
          <p className="mt-0.5 text-[13px] leading-snug">
            {t.quote.inflationBody(formatINR(audit.priceGapINR), audit.priceGapPercent)}
          </p>
        </div>
      )}

      {(audit.verdict === 'flagged' || audit.verdict === 'caution') && (
        <div
          className="rounded-2xl border p-4"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
            boxShadow: 'var(--card-shadow)',
          }}
        >
          <h4 className="text-[14px] font-bold" style={{ color: 'var(--text-primary)' }}>
            {t.quote.vendorTricksTitle}
          </h4>
          <ul
            className="mt-2 list-disc space-y-1.5 pl-4 text-[13px]"
            style={{ color: 'var(--text-secondary)' }}
          >
            {t.quote.vendorTricks.map((tip) => (
              <li key={tip} className="leading-snug">
                {tip}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
