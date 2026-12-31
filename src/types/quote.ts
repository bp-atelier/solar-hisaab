import type { LocalizedText } from './app';

export type BomItemKey =
  | 'panels'
  | 'inverter'
  | 'batteries'
  | 'structure'
  | 'dc_cable'
  | 'ac_cable'
  | 'safety_kit'
  | 'installation';

export interface BomLineItem {
  key: BomItemKey;
  label: LocalizedText;
  quantity: number;
  unit: LocalizedText;
  unitRateINR: number;
}

export interface QuoteState {
  vendorSystemKw: number;
  vendorQuoteINR: number;
  includeSubsidyNote: boolean;
  dcCableMeters: number;
  acCableMeters: number;
  rateOverrides: Partial<Record<BomItemKey, number>>;
}

export interface QuoteAuditResult {
  bomTotalINR: number;
  calculatedKw: number;
  oversizeFlag: boolean;
  oversizePercent: number;
  estimatedExtraKwCostINR: number;
  priceInflationFlag: boolean;
  priceGapINR: number;
  priceGapPercent: number;
  verdict: 'fair' | 'caution' | 'flagged' | 'empty';
}
