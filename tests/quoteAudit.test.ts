import test from 'node:test';
import assert from 'node:assert/strict';
import { buildSelectionsFromPreset } from '../src/data/appliances.ts';
import { buildBomItems, evaluateQuoteAudit } from '../src/engine/quoteAudit.ts';
import { computeSizing } from '../src/engine/solarMath.ts';
import type { CalculatorState } from '../src/types/calculator.ts';
import type { QuoteState } from '../src/types/quote.ts';

const calc: CalculatorState = {
  topology: 'off-grid',
  regionPreset: 'central',
  batteryType: 'lead_acid',
  selectedPanelWatts: 550,
  activePresetId: 'small_home',
  selections: buildSelectionsFromPreset('small_home'),
};
const sizing = computeSizing(calc);

test('Empty vendor inputs return verdict empty', () => {
  const quote: QuoteState = {
    vendorSystemKw: 0,
    vendorQuoteINR: 0,
    includeSubsidyNote: false,
    dcCableMeters: 8,
    acCableMeters: 10,
    rateOverrides: {},
  };
  const bom = buildBomItems(calc, sizing, quote);
  assert.equal(bom.length, 8);
  assert.equal(evaluateQuoteAudit(bom, sizing, quote).verdict, 'empty');
});

test('Inflated 5kW vendor quote triggers both oversize and price inflation flags', () => {
  const quote: QuoteState = {
    vendorSystemKw: 5,
    vendorQuoteINR: 340000,
    includeSubsidyNote: false,
    dcCableMeters: 8,
    acCableMeters: 10,
    rateOverrides: {},
  };
  const bom = buildBomItems(calc, sizing, quote);
  const audit = evaluateQuoteAudit(bom, sizing, quote);
  assert.equal(audit.oversizeFlag, true);
  assert.equal(audit.priceInflationFlag, true);
  assert.equal(audit.verdict, 'flagged');
  assert.equal(audit.estimatedExtraKwCostINR > 0, true);
  assert.equal(audit.priceGapINR > 0, true);
});

test('Fair quote within +/-15% passes cleanly', () => {
  const baseQuote: QuoteState = {
    vendorSystemKw: sizing.systemKw,
    vendorQuoteINR: 0,
    includeSubsidyNote: false,
    dcCableMeters: 8,
    acCableMeters: 10,
    rateOverrides: {},
  };
  const bom = buildBomItems(calc, sizing, baseQuote);
  const fairTotal = evaluateQuoteAudit(bom, sizing, baseQuote).bomTotalINR;
  const audit = evaluateQuoteAudit(bom, sizing, {
    ...baseQuote,
    vendorQuoteINR: fairTotal,
  });
  assert.equal(audit.oversizeFlag, false);
  assert.equal(audit.priceInflationFlag, false);
  assert.equal(audit.verdict, 'fair');
});
