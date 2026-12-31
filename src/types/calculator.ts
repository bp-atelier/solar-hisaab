import type { SystemTopology } from './diagram';
import type { LocalizedText } from './app';

export type ApplianceCategory = 'cooling' | 'lighting' | 'work' | 'heavy';
export type BatteryType = 'lead_acid' | 'lithium';
export type RegionPreset = 'north_west' | 'central' | 'cloudy_hills' | 'custom';

export interface ApplianceItem {
  id: string;
  category: ApplianceCategory;
  name: LocalizedText;
  subtitle: LocalizedText;
  defaultWatts: number;
  surgeFactor: number; // 1.0 resistive/electronics, 1.5 fridge/cooler, 2.0 pump
  defaultDayHours: number;
  defaultNightHours: number;
  thumbWebp: string;
  backdropWebp: string;
}

export interface CustomAppliance {
  id: string;
  name: string;
  watts: number;
  surgeFactor: number;
  defaultDayHours: number;
  defaultNightHours: number;
}

export interface ElectricityBillState {
  monthlyUnits: number;
  ratePerUnit: number;
  additionalCharges: number;
}

export interface ApplianceSelection {
  id: string;
  qty: number;
  watts: number;
  dayHours: number;
  nightHours: number;
}

export interface CalculatorState {
  topology: SystemTopology;
  regionPreset: RegionPreset;
  customSunHours?: number;
  customLossPercent?: number | null;
  batteryType: BatteryType;
  selectedPanelWatts: number;
  activePresetId: string | null;
  selections: Record<string, ApplianceSelection>;
  customAppliances?: CustomAppliance[];
  electricityBill?: ElectricityBillState;
}

export interface SizingSummary {
  peakLoadW: number;
  dailyWh: number;
  nightWh: number;
  systemKw: number;
  panelCount: number;
  panelWatts: number;
  inverterVA: number;
  inverterKva: number;
  systemVoltage: 12 | 24 | 48;
  batteryCount: number;
  estimatedLowINR: number;
  estimatedHighINR: number;
  sunHoursUsed?: number;
  lossPercentUsed?: number;
  expectedMonthlyGenUnits?: number;
  monthlyUsageUnits?: number;
}
