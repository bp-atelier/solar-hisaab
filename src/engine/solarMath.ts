import { APPLIANCE_MAP, REGION_PRESETS } from '../data/appliances.ts';
import {
  BATTERY_UNIT_RATES_INR,
  DEFAULT_RATES_INR,
  getInverterRateINR,
} from '../data/marketRates.ts';
import type { Language } from '../types/app.ts';
import type { CalculatorState, SizingSummary } from '../types/calculator.ts';

export const STANDARD_VA_TIERS = [850, 1100, 1500, 2000, 3000, 5000, 7500, 10000] as const;

/** Usable Wh per single battery module (per SPEC.md Section 3) */
export const USABLE_WH_PER_BATTERY = {
  lead_acid: 12 * 150 * 0.6 * 0.85, // 918 Wh
  lithium: 12.8 * 100 * 0.85 * 0.9, // 979.2 Wh
} as const;

export function ceilToStandardVA(rawVA: number): number {
  if (rawVA <= 0) return 0;
  for (const tier of STANDARD_VA_TIERS) {
    if (rawVA <= tier) return tier;
  }
  return Math.ceil(rawVA / 2500) * 2500;
}

export function getSystemVoltage(inverterVA: number): 12 | 24 | 48 {
  if (inverterVA >= 3000) return 48;
  if (inverterVA >= 1500) return 24;
  return 12;
}

export function getEffectiveSunHours(state: CalculatorState): number {
  if (state.regionPreset === 'custom') {
    const val = Number(state.customSunHours);
    if (Number.isFinite(val) && val >= 1 && val <= 9) return val;
    return 4.5;
  }
  return REGION_PRESETS[state.regionPreset]?.sunHours ?? 4.5;
}

export function getEffectiveLossPercent(state: CalculatorState): number {
  const defaultLoss = state.topology === 'on-grid' ? 18 : 25;
  if (state.customLossPercent != null && Number.isFinite(state.customLossPercent)) {
    return Math.min(50, Math.max(5, state.customLossPercent));
  }
  return defaultLoss;
}

export function computeSizing(state: CalculatorState): SizingSummary {
  const { topology, batteryType, selectedPanelWatts, selections, customAppliances } = state;
  const panelWatts = selectedPanelWatts > 0 ? selectedPanelWatts : 550;
  const customMap = new Map((customAppliances ?? []).map((c) => [c.id, c]));
  const sunHours = getEffectiveSunHours(state);
  const lossPercent = getEffectiveLossPercent(state);
  const systemEfficiency = Math.max(0.5, 1 - lossPercent / 100);

  let peakLoadW = 0;
  let dailyWh = 0;
  let nightWh = 0;

  for (const sel of Object.values(selections)) {
    if (!sel || sel.qty <= 0 || sel.watts <= 0) continue;
    const item = APPLIANCE_MAP[sel.id];
    const customItem = customMap.get(sel.id);
    const surgeFactor = item ? item.surgeFactor : customItem ? customItem.surgeFactor : 1.0;
    const totalW = sel.qty * sel.watts;

    peakLoadW += totalW * surgeFactor;
    dailyWh += totalW * (Math.max(0, sel.dayHours) + Math.max(0, sel.nightHours));
    nightWh += totalW * Math.max(0, sel.nightHours);
  }

  if (peakLoadW <= 0 || dailyWh <= 0) {
    return {
      peakLoadW: 0,
      dailyWh: 0,
      nightWh: 0,
      systemKw: 0,
      panelCount: 0,
      panelWatts,
      inverterVA: 0,
      inverterKva: 0,
      systemVoltage: 12,
      batteryCount: 0,
      estimatedLowINR: 0,
      estimatedHighINR: 0,
      sunHoursUsed: sunHours,
      lossPercentUsed: lossPercent,
      expectedMonthlyGenUnits: 0,
      monthlyUsageUnits: 0,
    };
  }

  const rawVA = (peakLoadW * 1.25) / 0.8;
  const inverterVA = ceilToStandardVA(rawVA);
  const inverterKva = Number((inverterVA / 1000).toFixed(2));
  const systemVoltage = getSystemVoltage(inverterVA);

  const panelKwRaw = dailyWh / (sunHours * systemEfficiency * 1000);
  const panelCount = Math.max(1, Math.ceil((panelKwRaw * 1000) / panelWatts));
  const systemKw = Number(((panelCount * panelWatts) / 1000).toFixed(2));
  const expectedMonthlyGenUnits = Number((systemKw * sunHours * systemEfficiency * 30).toFixed(1));
  const monthlyUsageUnits = Number(((dailyWh / 1000) * 30).toFixed(1));

  let batteryCount = 0;
  if (topology !== 'on-grid') {
    const usableWh = USABLE_WH_PER_BATTERY[batteryType];
    const backupTargetWh = Math.max(nightWh, dailyWh * 0.35);
    const rawBats = Math.ceil(backupTargetWh / usableWh);
    const voltageMinBats = systemVoltage === 48 ? 4 : systemVoltage === 24 ? 2 : 1;
    // Align battery count to a clean multiple of the system voltage string
    const aligned = Math.ceil(Math.max(rawBats, voltageMinBats) / voltageMinBats) * voltageMinBats;
    batteryCount = Math.max(voltageMinBats, aligned);
  }

  const panelsCost = panelCount * panelWatts * DEFAULT_RATES_INR.panels;
  const inverterCost = getInverterRateINR(inverterVA, topology);
  const batteriesCost = batteryCount * BATTERY_UNIT_RATES_INR[batteryType];
  const structureCost = systemKw * DEFAULT_RATES_INR.structure;
  const wiringAndSafety =
    16 * DEFAULT_RATES_INR.dc_cable +
    10 * DEFAULT_RATES_INR.ac_cable +
    DEFAULT_RATES_INR.safety_kit +
    DEFAULT_RATES_INR.installation;

  const baseTotal = panelsCost + inverterCost + batteriesCost + structureCost + wiringAndSafety;
  const estimatedLowINR = Math.round((baseTotal * 0.9) / 1000) * 1000;
  const estimatedHighINR = Math.round((baseTotal * 1.15) / 1000) * 1000;

  return {
    peakLoadW: Math.round(peakLoadW),
    dailyWh: Math.round(dailyWh),
    nightWh: Math.round(nightWh),
    systemKw,
    panelCount,
    panelWatts,
    inverterVA,
    inverterKva,
    systemVoltage,
    batteryCount,
    estimatedLowINR,
    estimatedHighINR,
    sunHoursUsed: sunHours,
    lossPercentUsed: lossPercent,
    expectedMonthlyGenUnits,
    monthlyUsageUnits,
  };
}

export function formatINR(amount: number): string {
  return `₹${Math.round(amount).toLocaleString('en-IN')}`;
}

export function formatINRCompact(amount: number): string {
  const abs = Math.abs(amount);
  if (abs >= 100000) {
    return `₹${(amount / 100000).toFixed(2).replace(/\.00$/, '')}L`;
  }
  if (abs >= 1000) {
    return `₹${Math.round(amount / 1000)}k`;
  }
  return `₹${Math.round(amount)}`;
}

export function formatWhatsAppSummary(
  state: CalculatorState,
  sizing: SizingSummary,
  lang: Language,
): string {
  const lines: string[] = [];
  const selectedList = Object.values(state.selections).filter((s) => s.qty > 0);

  if (lang === 'hi') {
    lines.push('सोलर हिसाब — अनुमानित सेटअप');
    lines.push('------------------------');
    lines.push(
      `सिस्टम: ${state.topology === 'on-grid' ? 'ऑन-ग्रिड (बिजली बिल कम)' : state.topology === 'hybrid' ? 'हाइब्रिड (बैकअप + बिल)' : 'ऑफ-ग्रिड (बैटरी बैकअप)'}`,
    );
    lines.push(
      `सिफारिश: ${sizing.panelCount} सोलर प्लेट (${sizing.panelWatts}W = ${sizing.systemKw} kW)` +
        (sizing.batteryCount > 0 ? ` + ${sizing.batteryCount} बैटरी` : '') +
        ` + 1 इन्वर्टर (${sizing.inverterKva} kVA)`,
    );
    lines.push(
      `अनुमानित खर्च: ${formatINR(sizing.estimatedLowINR)} – ${formatINR(sizing.estimatedHighINR)}`,
    );
    lines.push('');
    lines.push('चुने गए उपकरण:');
    for (const sel of selectedList) {
      const customName = state.customAppliances?.find((c) => c.id === sel.id)?.name;
      const name = APPLIANCE_MAP[sel.id]?.name.hi ?? customName ?? sel.id;
      lines.push(
        `• ${sel.qty}× ${name} (${sel.watts}W, दिन ${sel.dayHours}घं / रात ${sel.nightHours}घं)`,
      );
    }
    lines.push('');
    lines.push('कुल दैनिक खपत: ' + (sizing.dailyWh / 1000).toFixed(2) + ' यूनिट (kWh)');
    lines.push('नोट: डीलर से पैनल ब्रांड, तार की मोटाई (sq mm) और GI स्टैंड का वजन लिखित में लें।');
  } else {
    lines.push('Solar Hisaab — Estimated Setup');
    lines.push('-------------------------------');
    lines.push(
      `System: ${state.topology === 'on-grid' ? 'On-Grid (Cut Bill)' : state.topology === 'hybrid' ? 'Hybrid (Both)' : 'Off-Grid (Backup)'}`,
    );
    lines.push(
      `Recommended: ${sizing.panelCount} Solar Plates (${sizing.panelWatts}W = ${sizing.systemKw} kW)` +
        (sizing.batteryCount > 0 ? ` + ${sizing.batteryCount} Batteries` : '') +
        ` + 1 Inverter (${sizing.inverterKva} kVA)`,
    );
    lines.push(
      `Estimated Cost: ${formatINR(sizing.estimatedLowINR)} – ${formatINR(sizing.estimatedHighINR)}`,
    );
    lines.push('');
    lines.push('Selected Appliances:');
    for (const sel of selectedList) {
      const customName = state.customAppliances?.find((c) => c.id === sel.id)?.name;
      const name = APPLIANCE_MAP[sel.id]?.name.en ?? customName ?? sel.id;
      lines.push(
        `• ${sel.qty}× ${name} (${sel.watts}W, Day ${sel.dayHours}h / Night ${sel.nightHours}h)`,
      );
    }
    lines.push('');
    lines.push('Daily Usage: ' + (sizing.dailyWh / 1000).toFixed(2) + ' units (kWh)');
    lines.push('Tip: Ask the vendor to write panel brand, DC wire sq mm & GI stand weight on the bill.');
  }

  return lines.join('\n');
}
