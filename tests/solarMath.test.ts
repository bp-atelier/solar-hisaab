import test from 'node:test';
import assert from 'node:assert/strict';
import { buildSelectionsFromPreset } from '../src/data/appliances.ts';
import {
  ceilToStandardVA,
  computeSizing,
  formatINR,
  formatWhatsAppSummary,
  getSystemVoltage,
} from '../src/engine/solarMath.ts';
import type { CalculatorState } from '../src/types/calculator.ts';

test('ceilToStandardVA snaps to Indian inverter tiers', () => {
  assert.equal(ceilToStandardVA(0), 0);
  assert.equal(ceilToStandardVA(600), 850);
  assert.equal(ceilToStandardVA(1000), 1100);
  assert.equal(ceilToStandardVA(1450), 1500);
  assert.equal(ceilToStandardVA(1900), 2000);
  assert.equal(ceilToStandardVA(2100), 3000);
  assert.equal(ceilToStandardVA(4900), 5000);
  assert.equal(ceilToStandardVA(8000), 10000);
});

test('getSystemVoltage aligns 12V / 24V / 48V', () => {
  assert.equal(getSystemVoltage(850), 12);
  assert.equal(getSystemVoltage(1100), 12);
  assert.equal(getSystemVoltage(1500), 24);
  assert.equal(getSystemVoltage(2000), 24);
  assert.equal(getSystemVoltage(3000), 48);
  assert.equal(getSystemVoltage(5000), 48);
});

test('Small Home preset produces sane off-grid sizing', () => {
  const state: CalculatorState = {
    topology: 'off-grid',
    regionPreset: 'central',
    batteryType: 'lead_acid',
    selectedPanelWatts: 550,
    activePresetId: 'small_home',
    selections: buildSelectionsFromPreset('small_home'),
  };
  const sizing = computeSizing(state);
  assert.equal(sizing.panelCount >= 2, true);
  assert.equal(sizing.inverterVA, 850);
  assert.equal(sizing.batteryCount >= 2, true);
  assert.equal(sizing.estimatedHighINR > sizing.estimatedLowINR, true);
});

test('On-grid topology always sets batteryCount to 0', () => {
  const state: CalculatorState = {
    topology: 'on-grid',
    regionPreset: 'central',
    batteryType: 'lead_acid',
    selectedPanelWatts: 550,
    activePresetId: 'kirana_shop',
    selections: buildSelectionsFromPreset('kirana_shop'),
  };
  const sizing = computeSizing(state);
  assert.equal(sizing.batteryCount, 0);
  assert.equal(sizing.panelCount > 0, true);
});

test('Farm borewell applies 2.0x pump surge factor', () => {
  const state: CalculatorState = {
    topology: 'off-grid',
    regionPreset: 'central',
    batteryType: 'lead_acid',
    selectedPanelWatts: 550,
    activePresetId: 'farm_borewell',
    selections: buildSelectionsFromPreset('farm_borewell'),
  };
  const sizing = computeSizing(state);
  // 1 HP pump (750W * 2.0 = 1500W) + 2 flood lights (100W) = 1600W peak
  assert.equal(sizing.peakLoadW, 1600);
  assert.equal(sizing.inverterVA, 3000);
  assert.equal(sizing.systemVoltage, 48);
  assert.equal(sizing.batteryCount % 4, 0);
});

test('formatINR and formatWhatsAppSummary produce clean EN/HI output', () => {
  assert.equal(formatINR(105000), '₹1,05,000');
  const state: CalculatorState = {
    topology: 'off-grid',
    regionPreset: 'central',
    batteryType: 'lead_acid',
    selectedPanelWatts: 550,
    activePresetId: 'small_home',
    selections: buildSelectionsFromPreset('small_home'),
  };
  const sizing = computeSizing(state);
  const enText = formatWhatsAppSummary(state, sizing, 'en');
  const hiText = formatWhatsAppSummary(state, sizing, 'hi');
  assert.match(enText, /Solar Hisaab/);
  assert.match(hiText, /सोलर हिसाब/);
});
