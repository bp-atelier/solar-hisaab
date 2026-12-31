import { Flame, IndianRupee, Sun, TrendingDown } from 'lucide-react';
import { formatINR } from '../../engine/solarMath';
import { useAppStore } from '../../store/useAppStore';

const BILL_SAMPLES = [
  {
    id: 'small',
    en: 'Small Home',
    hi: 'छोटा घर',
    units: 150,
    rate: 6.5,
    extra: 180,
  },
  {
    id: 'medium',
    en: 'Medium Home',
    hi: 'मध्यम घर',
    units: 350,
    rate: 7.5,
    extra: 320,
  },
  {
    id: 'heavy',
    en: 'AC Home',
    hi: 'AC वाला घर',
    units: 700,
    rate: 8.5,
    extra: 550,
  },
  {
    id: 'shop',
    en: 'Shop',
    hi: 'दुकान',
    units: 500,
    rate: 9.0,
    extra: 450,
  },
];

export function ElectricityBillVisualizer() {
  const { state, sizing, t, dispatch } = useAppStore();
  const bill = state.calculatorState.electricityBill ?? {
    monthlyUnits: 150,
    ratePerUnit: 7.5,
    additionalCharges: 220,
  };

  const updateBill = (patch: Partial<typeof bill>) => {
    dispatch({
      type: 'UPDATE_CALCULATOR',
      patch: { electricityBill: { ...bill, ...patch } },
    });
  };

  const energyCost = bill.monthlyUnits * bill.ratePerUnit;
  const totalBill = Math.max(0, Math.round(energyCost + bill.additionalCharges));
  const solarGenUnits = sizing.expectedMonthlyGenUnits ?? 0;
  const coveragePct =
    bill.monthlyUnits > 0
      ? Math.min(100, Math.round((solarGenUnits / bill.monthlyUnits) * 100))
      : 0;
  const unitsDiff = solarGenUnits - bill.monthlyUnits;
  const offsetUnits = Math.min(bill.monthlyUnits, solarGenUnits);
  const estMonthlySavings = Math.round(offsetUnits * bill.ratePerUnit);
  const maxBar = Math.max(bill.monthlyUnits, solarGenUnits, 100);
  const currentBarWidth = Math.min(100, Math.round((bill.monthlyUnits / maxBar) * 100));
  const solarBarWidth = Math.min(100, Math.round((solarGenUnits / maxBar) * 100));

  return (
    <div
      className="rounded-2xl border p-4 sm:p-5"
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderColor: 'var(--border-subtle)',
        boxShadow: 'var(--card-shadow)',
      }}
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="text-[16px] font-bold sm:text-[17px]" style={{ color: 'var(--text-primary)' }}>
            {t.calc.billTitle}
          </h3>
          <p className="mt-0.5 text-[12px]" style={{ color: 'var(--text-secondary)' }}>
            {t.calc.billSubtitle}
          </p>
        </div>

        {/* Total Current Bill badge */}
        <div
          className="rounded-xl px-3 py-1.5 text-right"
          style={{ backgroundColor: 'var(--pill-rose-bg)' }}
        >
          <span className="block text-[10px] font-bold uppercase tracking-wide" style={{ color: 'var(--pill-rose-text)' }}>
            {t.calc.billTotalLabel}
          </span>
          <span className="text-[18px] font-bold tabular-nums" style={{ color: 'var(--pill-rose-text)' }}>
            {formatINR(totalBill)}/mo
          </span>
        </div>
      </div>

      {/* Quick sample pills for users without a bill */}
      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        <span className="mr-1 text-[11px] font-bold uppercase" style={{ color: 'var(--text-muted)' }}>
          {t.calc.billSampleLabel}:
        </span>
        {BILL_SAMPLES.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() =>
              updateBill({
                monthlyUnits: s.units,
                ratePerUnit: s.rate,
                additionalCharges: s.extra,
              })
            }
            className="min-h-[32px] cursor-pointer rounded-full border px-2.5 text-[11px] font-semibold transition-colors"
            style={{
              backgroundColor: 'var(--bg-surface-muted)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)',
            }}
          >
            {state.language === 'hi' ? s.hi : s.en} ({s.units}u)
          </button>
        ))}
      </div>

      {/* 3 Inputs */}
      <div className="mt-3 grid gap-2.5 sm:grid-cols-3">
        <label className="block space-y-1">
          <span className="text-[11px] font-semibold" style={{ color: 'var(--text-secondary)' }}>
            {t.calc.billUnitsLabel}
          </span>
          <input
            type="number"
            min={0}
            max={10000}
            value={bill.monthlyUnits}
            onChange={(e) => updateBill({ monthlyUnits: Math.max(0, Number(e.target.value) || 0) })}
            className="min-h-[42px] w-full rounded-xl border px-3 text-[14px] font-bold tabular-nums"
            style={{
              backgroundColor: 'var(--bg-surface-muted)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)',
            }}
          />
        </label>

        <label className="block space-y-1">
          <span className="text-[11px] font-semibold" style={{ color: 'var(--text-secondary)' }}>
            {t.calc.billRateLabel}
          </span>
          <input
            type="number"
            min={0}
            max={50}
            step={0.5}
            value={bill.ratePerUnit}
            onChange={(e) => updateBill({ ratePerUnit: Math.max(0, Number(e.target.value) || 0) })}
            className="min-h-[42px] w-full rounded-xl border px-3 text-[14px] font-bold tabular-nums"
            style={{
              backgroundColor: 'var(--bg-surface-muted)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)',
            }}
          />
        </label>

        <label className="block space-y-1">
          <span className="text-[11px] font-semibold" style={{ color: 'var(--text-secondary)' }}>
            {t.calc.billExtraLabel}
          </span>
          <input
            type="number"
            min={0}
            max={50000}
            step={10}
            value={bill.additionalCharges}
            onChange={(e) =>
              updateBill({ additionalCharges: Math.max(0, Number(e.target.value) || 0) })
            }
            className="min-h-[42px] w-full rounded-xl border px-3 text-[14px] font-bold tabular-nums"
            style={{
              backgroundColor: 'var(--bg-surface-muted)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)',
            }}
          />
        </label>
      </div>

      {/* Visual comparison bars */}
      <div
        className="mt-4 space-y-3 rounded-xl border p-3.5"
        style={{
          backgroundColor: 'var(--bg-surface-muted)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        {/* Current usage bar */}
        <div className="space-y-1">
          <div className="flex items-center justify-between text-[12px] font-semibold">
            <span className="flex items-center gap-1.5" style={{ color: 'var(--text-primary)' }}>
              <Flame className="h-3.5 w-3.5" style={{ color: 'var(--accent-rose)' }} />
              {t.calc.billCurrentUsage}
            </span>
            <span className="tabular-nums font-bold" style={{ color: 'var(--accent-rose)' }}>
              {bill.monthlyUnits} {t.calc.unitsShort}
            </span>
          </div>
          <div className="h-3 w-full overflow-hidden rounded-full" style={{ backgroundColor: 'var(--border-subtle)' }}>
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{ width: `${currentBarWidth}%`, backgroundColor: 'var(--accent-rose)' }}
            />
          </div>
        </div>

        {/* Solar generation bar */}
        <div className="space-y-1">
          <div className="flex items-center justify-between text-[12px] font-semibold">
            <span className="flex items-center gap-1.5" style={{ color: 'var(--text-primary)' }}>
              <Sun className="h-3.5 w-3.5" style={{ color: 'var(--accent-emerald)' }} />
              {t.calc.billSolarGen} ({sizing.systemKw} kW • {sizing.sunHoursUsed ?? 4.5}h • -{sizing.lossPercentUsed ?? 20}% loss)
            </span>
            <span className="tabular-nums font-bold" style={{ color: 'var(--accent-emerald)' }}>
              {solarGenUnits} {t.calc.unitsShort}
            </span>
          </div>
          <div className="h-3 w-full overflow-hidden rounded-full" style={{ backgroundColor: 'var(--border-subtle)' }}>
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{ width: `${solarBarWidth}%`, backgroundColor: 'var(--accent-emerald)' }}
            />
          </div>
        </div>

        {/* Summary stat chips */}
        <div className="grid grid-cols-3 gap-2 pt-1">
          <div className="rounded-lg p-2 text-center" style={{ backgroundColor: 'var(--bg-surface)' }}>
            <span className="block text-[10px] font-bold uppercase" style={{ color: 'var(--text-muted)' }}>
              {t.calc.billCoverageLabel}
            </span>
            <span className="text-[15px] font-bold tabular-nums" style={{ color: 'var(--accent-teal)' }}>
              {coveragePct}%
            </span>
          </div>
          <div className="rounded-lg p-2 text-center" style={{ backgroundColor: 'var(--bg-surface)' }}>
            <span className="flex items-center justify-center gap-0.5 text-[10px] font-bold uppercase" style={{ color: 'var(--text-muted)' }}>
              <IndianRupee className="h-3 w-3" />
              {t.calc.billSavingsLabel}
            </span>
            <span className="text-[15px] font-bold tabular-nums" style={{ color: 'var(--accent-emerald)' }}>
              ~{formatINR(estMonthlySavings)}
            </span>
          </div>
          <div className="rounded-lg p-2 text-center" style={{ backgroundColor: 'var(--bg-surface)' }}>
            <span className="flex items-center justify-center gap-0.5 text-[10px] font-bold uppercase" style={{ color: 'var(--text-muted)' }}>
              <TrendingDown className="h-3 w-3" />
              {unitsDiff >= 0 ? t.calc.billSurplus : t.calc.billDeficit}
            </span>
            <span
              className="text-[15px] font-bold tabular-nums"
              style={{ color: unitsDiff >= 0 ? 'var(--accent-emerald)' : 'var(--accent-amber)' }}
            >
              {unitsDiff >= 0 ? `+${unitsDiff.toFixed(0)}` : Math.abs(unitsDiff).toFixed(0)} u
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
