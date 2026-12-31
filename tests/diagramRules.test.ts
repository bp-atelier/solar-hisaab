import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluateDiagram } from '../src/engine/diagramRules.ts';
import type { DiagramState } from '../src/types/diagram.ts';

const base: DiagramState = {
  topology: 'off-grid',
  panelPlacement: 'roof_low',
  batteryLocation: 'veranda_shaded',
  timeOfDay: 'sunny_day',
  panelCount: 3,
  batteryCount: 2,
  inverterKva: 2,
  hasRoofShade: false,
  showLabels: true,
};

test('DC wire lengths follow SPEC.md placement rules', () => {
  assert.equal(evaluateDiagram(base).dcCableMeters, 8);
  assert.equal(
    evaluateDiagram({ ...base, panelPlacement: 'roof_elevated', batteryLocation: 'veranda_shaded' }).dcCableMeters,
    10,
  );
  assert.equal(
    evaluateDiagram({ ...base, panelPlacement: 'roof_low', batteryLocation: 'sealed_sun_box' }).dcCableMeters,
    14,
  );
  const groundFar = evaluateDiagram({
    ...base,
    panelPlacement: 'ground_yard',
    batteryLocation: 'veranda_shaded',
  });
  assert.equal(groundFar.dcCableMeters, 22);
  assert.equal(groundFar.voltageDropWarning, true);
});

test('Airflow & heat rules catch sealed sun box and multi-battery store room', () => {
  assert.equal(evaluateDiagram(base).airflowStatus, 'good');
  assert.equal(
    evaluateDiagram({ ...base, batteryLocation: 'store_room_vented', batteryCount: 2 }).airflowStatus,
    'caution',
  );
  assert.equal(
    evaluateDiagram({ ...base, batteryLocation: 'store_room_vented', batteryCount: 1 }).airflowStatus,
    'good',
  );
  assert.equal(
    evaluateDiagram({ ...base, batteryLocation: 'sealed_sun_box' }).airflowStatus,
    'danger',
  );
});

test('Roof capacity warning triggers above 6 panels on roof, not on ground yard', () => {
  assert.equal(evaluateDiagram({ ...base, panelCount: 6 }).roofCapacityWarning, false);
  assert.equal(evaluateDiagram({ ...base, panelCount: 7 }).roofCapacityWarning, true);
  assert.equal(
    evaluateDiagram({ ...base, panelCount: 8, panelPlacement: 'ground_yard' }).roofCapacityWarning,
    false,
  );
});

test('Energy flows reverse cleanly between day/night and topology', () => {
  const sunnyOnGrid = evaluateDiagram({ ...base, topology: 'on-grid', batteryCount: 0 });
  assert.equal(sunnyOnGrid.activeFlows.solarToInverterDC, 'fast');
  assert.equal(sunnyOnGrid.activeFlows.inverterToBatteryDC, 'none');
  assert.equal(sunnyOnGrid.activeFlows.gridExchangeAC, 'exporting');

  const nightOnGrid = evaluateDiagram({
    ...base,
    topology: 'on-grid',
    batteryCount: 0,
    timeOfDay: 'night',
  });
  assert.equal(nightOnGrid.activeFlows.solarToInverterDC, 'none');
  assert.equal(nightOnGrid.activeFlows.gridExchangeAC, 'importing');

  const nightOffGrid = evaluateDiagram({ ...base, timeOfDay: 'night' });
  assert.equal(nightOffGrid.activeFlows.inverterToBatteryDC, 'discharging');
  assert.equal(nightOffGrid.activeFlows.gridExchangeAC, 'none');
});
