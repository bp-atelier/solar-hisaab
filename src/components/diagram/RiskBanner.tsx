import { AlertTriangle, CheckCircle2, Flame, Wind } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import type { PlacementMetrics } from '../../types/diagram';

interface RiskBannerProps {
  metrics: PlacementMetrics;
}

export function RiskBanner({ metrics }: RiskBannerProps) {
  const { t } = useAppStore();

  const heatText =
    metrics.heatRiskMessageKey === 'heat.sealed_sun_box'
      ? t.heat.sealed_sun_box
      : metrics.heatRiskMessageKey === 'heat.store_room_vented_caution'
        ? t.heat.store_room_vented_caution
        : metrics.heatRiskMessageKey === 'heat.store_room_vented_good'
          ? t.heat.store_room_vented_good
          : t.heat.veranda_shaded;

  const tone =
    metrics.airflowStatus === 'danger'
      ? {
          bg: 'var(--pill-rose-bg)',
          text: 'var(--pill-rose-text)',
          border: 'var(--accent-rose)',
          Icon: Flame,
        }
      : metrics.airflowStatus === 'caution'
        ? {
            bg: 'var(--pill-amber-bg)',
            text: 'var(--pill-amber-text)',
            border: 'var(--accent-amber)',
            Icon: Wind,
          }
        : {
            bg: 'var(--pill-emerald-bg)',
            text: 'var(--pill-emerald-text)',
            border: 'var(--accent-emerald)',
            Icon: CheckCircle2,
          };

  const StatusIcon = tone.Icon;

  return (
    <div className="space-y-2.5">
      <div
        className="flex items-start gap-3 rounded-2xl border p-3.5"
        style={{
          backgroundColor: tone.bg,
          borderColor: tone.border,
          color: tone.text,
        }}
      >
        <StatusIcon className="mt-0.5 h-5 w-5 shrink-0" />
        <div className="min-w-0">
          <p className="text-[14px] font-bold">
            {t.diagram.airflowTitles[metrics.airflowStatus]}
          </p>
          <p className="mt-0.5 text-[13px] leading-snug">{heatText}</p>
        </div>
      </div>

      {metrics.roofCapacityWarning && (
        <div
          className="flex items-start gap-3 rounded-2xl border p-3.5"
          style={{
            backgroundColor: 'var(--pill-amber-bg)',
            borderColor: 'var(--accent-amber)',
            color: 'var(--pill-amber-text)',
          }}
        >
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
          <div>
            <p className="text-[14px] font-bold">{t.diagram.roofWarningTitle}</p>
            <p className="mt-0.5 text-[13px] leading-snug">
              {t.diagram.roofWarningBody}
            </p>
          </div>
        </div>
      )}

      {metrics.voltageDropWarning && (
        <div
          className="flex items-start gap-3 rounded-2xl border p-3.5"
          style={{
            backgroundColor: 'var(--pill-rose-bg)',
            borderColor: 'var(--accent-rose)',
            color: 'var(--pill-rose-text)',
          }}
        >
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
          <div>
            <p className="text-[14px] font-bold">{t.diagram.voltageWarningTitle}</p>
            <p className="mt-0.5 text-[13px] leading-snug">
              {t.diagram.voltageWarningBody}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
