import type { BatteryType } from '../types/calculator';
import type { SystemTopology } from '../types/diagram';
import type { BomItemKey } from '../types/quote';

export const DEFAULT_RATES_INR: Record<Exclude<BomItemKey, 'inverter' | 'batteries'>, number> = {
  panels: 30, // per Watt (Mono PERC / Bifacial)
  structure: 7500, // per kW (GI / Elevated)
  dc_cable: 65, // per meter (4 sq mm solar DC cable)
  ac_cable: 55, // per meter (AC wire & conduit)
  safety_kit: 6500, // flat set (ACDB, DCDB, Earthing, LA)
  installation: 8000, // flat (install, transport & net meter)
};

export const BATTERY_UNIT_RATES_INR: Record<BatteryType, number> = {
  lead_acid: 15500, // 12V 150Ah Tubular
  lithium: 28500, // 12.8V 100Ah LiFePO4
};

export const INVERTER_TIER_RATES_INR: Record<number, number> = {
  850: 6500,
  1100: 8500,
  1500: 12500,
  2000: 18000,
  3000: 29000,
  5000: 46000,
  7500: 68000,
  10000: 92000,
};

export function getInverterRateINR(inverterVA: number, topology: SystemTopology): number {
  const base =
    INVERTER_TIER_RATES_INR[inverterVA] ?? Math.round((inverterVA / 1000) * 9500);
  if (topology === 'on-grid') return Math.round(base * 0.9);
  if (topology === 'hybrid') return Math.round(base * 1.25);
  return base;
}
