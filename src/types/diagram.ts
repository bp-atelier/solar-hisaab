export type SystemTopology = 'off-grid' | 'on-grid' | 'hybrid';
export type PanelPlacement = 'roof_low' | 'roof_elevated' | 'ground_yard';
export type BatteryLocation = 'veranda_shaded' | 'store_room_vented' | 'sealed_sun_box';
export type TimeOfDay = 'sunny_day' | 'cloudy_day' | 'night';

export interface DiagramState {
  topology: SystemTopology;
  panelPlacement: PanelPlacement;
  batteryLocation: BatteryLocation;
  timeOfDay: TimeOfDay;
  panelCount: number;
  batteryCount: number;
  inverterKva: number;
  hasRoofShade: boolean;
  showLabels: boolean;
}

export interface PlacementMetrics {
  dcCableMeters: number;
  acCableMeters: number;
  requiredAreaSqFt: number;
  roofCapacityWarning: boolean;
  airflowStatus: 'good' | 'caution' | 'danger';
  heatRiskMessageKey: string;
  voltageDropWarning: boolean;
  activeFlows: {
    solarToInverterDC: 'none' | 'slow' | 'fast';
    inverterToBatteryDC: 'none' | 'charging' | 'discharging';
    inverterToHomeAC: 'none' | 'active';
    gridExchangeAC: 'none' | 'importing' | 'exporting';
  };
}
