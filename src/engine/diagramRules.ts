import type { DiagramState, PlacementMetrics } from '../types/diagram.ts';

export const AREA_PER_PANEL_SQFT = 28;
export const SINGLE_STORY_MAX_ROOF_PANELS = 6;

const BASE_DC_CABLE_METERS: Record<
  DiagramState['panelPlacement'],
  Record<DiagramState['batteryLocation'], number>
> = {
  roof_low: {
    veranda_shaded: 8,
    store_room_vented: 10,
    sealed_sun_box: 14,
  },
  roof_elevated: {
    veranda_shaded: 10,
    store_room_vented: 12,
    sealed_sun_box: 16,
  },
  ground_yard: {
    veranda_shaded: 22,
    store_room_vented: 12,
    sealed_sun_box: 6,
  },
};

const BASE_AC_CABLE_METERS: Record<DiagramState['batteryLocation'], number> = {
  veranda_shaded: 10,
  store_room_vented: 12,
  sealed_sun_box: 18,
};

export function evaluateDiagram(state: DiagramState): PlacementMetrics {
  const dcCableMeters =
    BASE_DC_CABLE_METERS[state.panelPlacement][state.batteryLocation];
  const acCableMeters = BASE_AC_CABLE_METERS[state.batteryLocation];
  const requiredAreaSqFt = Math.max(0, state.panelCount) * AREA_PER_PANEL_SQFT;

  const roofCapacityWarning =
    state.panelPlacement !== 'ground_yard' &&
    state.panelCount > SINGLE_STORY_MAX_ROOF_PANELS;

  // 12V / 24V systems (< 3kVA) suffer noticeable DC drop beyond 15m
  const voltageDropWarning = dcCableMeters > 15 && state.inverterKva < 3;

  let airflowStatus: PlacementMetrics['airflowStatus'] = 'good';
  let heatRiskMessageKey = 'heat.veranda_shaded';

  if (state.batteryLocation === 'sealed_sun_box') {
    airflowStatus = 'danger';
    heatRiskMessageKey = 'heat.sealed_sun_box';
  } else if (state.batteryLocation === 'store_room_vented') {
    if (state.topology !== 'on-grid' && state.batteryCount >= 2) {
      airflowStatus = 'caution';
      heatRiskMessageKey = 'heat.store_room_vented_caution';
    } else {
      airflowStatus = 'good';
      heatRiskMessageKey = 'heat.store_room_vented_good';
    }
  } else {
    airflowStatus = 'good';
    heatRiskMessageKey = 'heat.veranda_shaded';
  }

  // Active energy flows
  const hasPanels = state.panelCount > 0;
  const hasBats = state.topology !== 'on-grid' && state.batteryCount > 0;

  let solarToInverterDC: PlacementMetrics['activeFlows']['solarToInverterDC'] = 'none';
  if (hasPanels && state.timeOfDay === 'sunny_day') {
    solarToInverterDC = state.hasRoofShade ? 'slow' : 'fast';
  } else if (hasPanels && state.timeOfDay === 'cloudy_day') {
    solarToInverterDC = 'slow';
  }

  let inverterToBatteryDC: PlacementMetrics['activeFlows']['inverterToBatteryDC'] = 'none';
  if (hasBats) {
    if (state.timeOfDay === 'night') {
      inverterToBatteryDC = 'discharging';
    } else if (solarToInverterDC !== 'none') {
      inverterToBatteryDC = 'charging';
    }
  }

  const inverterToHomeAC: PlacementMetrics['activeFlows']['inverterToHomeAC'] =
    solarToInverterDC !== 'none' || hasBats || state.topology !== 'off-grid'
      ? 'active'
      : 'none';

  let gridExchangeAC: PlacementMetrics['activeFlows']['gridExchangeAC'] = 'none';
  if (state.topology === 'on-grid') {
    gridExchangeAC =
      state.timeOfDay === 'sunny_day' && !state.hasRoofShade
        ? 'exporting'
        : 'importing';
  } else if (state.topology === 'hybrid') {
    if (state.timeOfDay === 'sunny_day' && !state.hasRoofShade) {
      gridExchangeAC = 'exporting';
    } else if (state.timeOfDay === 'night') {
      gridExchangeAC = 'importing';
    }
  }

  return {
    dcCableMeters,
    acCableMeters,
    requiredAreaSqFt,
    roofCapacityWarning,
    airflowStatus,
    heatRiskMessageKey,
    voltageDropWarning,
    activeFlows: {
      solarToInverterDC,
      inverterToBatteryDC,
      inverterToHomeAC,
      gridExchangeAC,
    },
  };
}
