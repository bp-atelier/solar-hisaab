import type { LocalizedText } from '../types/app';
import type { ApplianceItem, ApplianceSelection, RegionPreset } from '../types/calculator';

export interface PresetDefinition {
  id: string;
  label: LocalizedText;
  subtitle: LocalizedText;
  items: Record<string, { qty: number; dayHours: number; nightHours: number }>;
}

export const REGION_PRESETS: Record<
  RegionPreset,
  { sunHours: number; label: LocalizedText; hint: LocalizedText }
> = {
  north_west: {
    sunHours: 5.0,
    label: { en: 'North / West India', hi: 'उत्तर / पश्चिम भारत' },
    hint: { en: '5.0 peak sun hrs/day', hi: '5.0 घंटे तेज़ धूप/दिन' },
  },
  central: {
    sunHours: 4.5,
    label: { en: 'Central / East / South', hi: 'मध्य / पूर्व / दक्षिण' },
    hint: { en: '4.5 peak sun hrs/day', hi: '4.5 घंटे तेज़ धूप/दिन' },
  },
  cloudy_hills: {
    sunHours: 3.8,
    label: { en: 'Cloudy / Hills', hi: 'बादल / पहाड़ी क्षेत्र' },
    hint: { en: '3.8 peak sun hrs/day', hi: '3.8 घंटे धूप/दिन' },
  },
  custom: {
    sunHours: 4.5,
    label: { en: 'Custom Peak Sun Hours', hi: 'कस्टम पीक सन आवर्स' },
    hint: { en: 'Enter your own value', hi: 'अपना मान दर्ज करें' },
  },
};

export const PANEL_WATT_OPTIONS = [440, 550, 600] as const;

export const APPLIANCE_CATALOG: ApplianceItem[] = [
  // Lighting
  {
    id: 'led_bulb',
    category: 'lighting',
    name: { en: 'LED Bulb', hi: 'LED बल्ब' },
    subtitle: { en: 'Standard room light', hi: 'सामान्य कमरे की लाइट' },
    defaultWatts: 9,
    surgeFactor: 1.0,
    defaultDayHours: 1,
    defaultNightHours: 6,
    thumbWebp: '/assets/webp/app-led-bulb.webp',
    backdropWebp: '/assets/webp/bg-lighting.webp',
  },
  {
    id: 'tube_light',
    category: 'lighting',
    name: { en: 'LED Tube Light', hi: 'LED ट्यूब लाइट' },
    subtitle: { en: 'Shop or hall lighting', hi: 'दुकान या हॉल की रोशनी' },
    defaultWatts: 20,
    surgeFactor: 1.0,
    defaultDayHours: 6,
    defaultNightHours: 4,
    thumbWebp: '/assets/webp/app-tube-light.webp',
    backdropWebp: '/assets/webp/bg-lighting.webp',
  },
  {
    id: 'flood_light',
    category: 'lighting',
    name: { en: 'Outdoor Flood Light', hi: 'बाहरी फ्लड लाइट' },
    subtitle: { en: 'Yard or farm security light', hi: 'आंगन या खेत की सुरक्षा लाइट' },
    defaultWatts: 50,
    surgeFactor: 1.0,
    defaultDayHours: 0,
    defaultNightHours: 8,
    thumbWebp: '/assets/webp/app-flood-light.webp',
    backdropWebp: '/assets/webp/bg-lighting.webp',
  },

  // Cooling
  {
    id: 'ceiling_fan',
    category: 'cooling',
    name: { en: 'Ceiling Fan', hi: 'छत का पंखा' },
    subtitle: { en: 'Regular 75W fan (BLDC ~30W)', hi: 'सामान्य 75W पंखा (BLDC ~30W)' },
    defaultWatts: 75,
    surgeFactor: 1.0,
    defaultDayHours: 6,
    defaultNightHours: 8,
    thumbWebp: '/assets/webp/app-fan.webp',
    backdropWebp: '/assets/webp/bg-cooling.webp',
  },
  {
    id: 'air_cooler',
    category: 'cooling',
    name: { en: 'Air Cooler', hi: 'एयर कूलर' },
    subtitle: { en: 'Desert or room cooler', hi: 'कमरे या डेज़र्ट कूलर' },
    defaultWatts: 180,
    surgeFactor: 1.5,
    defaultDayHours: 5,
    defaultNightHours: 6,
    thumbWebp: '/assets/webp/app-cooler.webp',
    backdropWebp: '/assets/webp/bg-cooling.webp',
  },
  {
    id: 'single_fridge',
    category: 'cooling',
    name: { en: 'Single-Door Fridge', hi: 'सिंगल-डोर फ्रिज' },
    subtitle: { en: 'Runs on & off with compressor', hi: 'कंप्रेसर के साथ रुक-रुक कर चलता है' },
    defaultWatts: 150,
    surgeFactor: 1.5,
    defaultDayHours: 6,
    defaultNightHours: 4,
    thumbWebp: '/assets/webp/app-fridge.webp',
    backdropWebp: '/assets/webp/bg-cooling.webp',
  },
  {
    id: 'deep_freezer',
    category: 'cooling',
    name: { en: 'Shop Deep Freezer', hi: 'दुकान डीप फ्रीज़र' },
    subtitle: { en: 'Ice cream or cold drink chest', hi: 'आइसक्रीम या कोल्ड ड्रिंक फ्रीज़र' },
    defaultWatts: 250,
    surgeFactor: 1.5,
    defaultDayHours: 8,
    defaultNightHours: 4,
    thumbWebp: '/assets/webp/app-freezer.webp',
    backdropWebp: '/assets/webp/bg-cooling.webp',
  },

  // Work & Home
  {
    id: 'phone_charger',
    category: 'work',
    name: { en: 'Phone Charger', hi: 'फोन चार्जर' },
    subtitle: { en: 'Standard mobile charging', hi: 'सामान्य मोबाइल चार्जिंग' },
    defaultWatts: 10,
    surgeFactor: 1.0,
    defaultDayHours: 2,
    defaultNightHours: 2,
    thumbWebp: '/assets/webp/app-phone.webp',
    backdropWebp: '/assets/webp/bg-work.webp',
  },
  {
    id: 'wifi_router',
    category: 'work',
    name: { en: 'Wi-Fi Router', hi: 'वाई-फाई राउटर' },
    subtitle: { en: 'Always-on broadband box', hi: 'लगातार चलने वाला इंटरनेट बॉक्स' },
    defaultWatts: 15,
    surgeFactor: 1.0,
    defaultDayHours: 12,
    defaultNightHours: 12,
    thumbWebp: '/assets/webp/app-router.webp',
    backdropWebp: '/assets/webp/bg-work.webp',
  },
  {
    id: 'led_tv',
    category: 'work',
    name: { en: 'LED TV', hi: 'LED टीवी' },
    subtitle: { en: '32–43 inch home television', hi: '32–43 इंच घर का टीवी' },
    defaultWatts: 80,
    surgeFactor: 1.0,
    defaultDayHours: 2,
    defaultNightHours: 3,
    thumbWebp: '/assets/webp/app-tv.webp',
    backdropWebp: '/assets/webp/bg-work.webp',
  },
  {
    id: 'desktop_pc',
    category: 'work',
    name: { en: 'Desktop PC + Monitor', hi: 'डेस्कटॉप कंप्यूटर + मॉनिटर' },
    subtitle: { en: 'Work-from-home desk setup', hi: 'वर्क-फ्रॉम-होम कंप्यूटर सेटअप' },
    defaultWatts: 220,
    surgeFactor: 1.0,
    defaultDayHours: 8,
    defaultNightHours: 1,
    thumbWebp: '/assets/webp/app-pc.webp',
    backdropWebp: '/assets/webp/bg-work.webp',
  },

  // Heavy
  {
    id: 'water_pump_1hp',
    category: 'heavy',
    name: { en: 'Water Pump (1 HP)', hi: 'पानी का पंप (1 HP)' },
    subtitle: { en: 'High starting surge (2×)', hi: 'शुरू में दोगुना लोड (2×)' },
    defaultWatts: 750,
    surgeFactor: 2.0,
    defaultDayHours: 2,
    defaultNightHours: 0,
    thumbWebp: '/assets/webp/app-pump.webp',
    backdropWebp: '/assets/webp/bg-heavy.webp',
  },
  {
    id: 'mixer_grinder',
    category: 'heavy',
    name: { en: 'Mixer Grinder', hi: 'मिक्सर ग्राइंडर' },
    subtitle: { en: 'Short bursts of kitchen use', hi: 'रसोई में कम समय के लिए' },
    defaultWatts: 500,
    surgeFactor: 1.5,
    defaultDayHours: 0.5,
    defaultNightHours: 0.5,
    thumbWebp: '/assets/webp/app-mixer.webp',
    backdropWebp: '/assets/webp/bg-heavy.webp',
  },
  {
    id: 'ac_1ton_inv',
    category: 'heavy',
    name: { en: '1 Ton Inverter AC', hi: '1 टन इन्वर्टर AC' },
    subtitle: { en: 'Needs large battery bank if off-grid', hi: 'ऑफ-ग्रिड में बड़ी बैटरी चाहिए' },
    defaultWatts: 1100,
    surgeFactor: 1.5,
    defaultDayHours: 4,
    defaultNightHours: 2,
    thumbWebp: '/assets/webp/app-ac.webp',
    backdropWebp: '/assets/webp/bg-heavy.webp',
  },
];

export const APPLIANCE_MAP: Record<string, ApplianceItem> = Object.fromEntries(
  APPLIANCE_CATALOG.map((item) => [item.id, item]),
);

export const PRESETS: PresetDefinition[] = [
  {
    id: 'small_home',
    label: { en: 'Small Home', hi: 'छोटा घर' },
    subtitle: { en: '3 bulbs, 2 fans, TV, chargers', hi: '3 बल्ब, 2 पंखे, टीवी, चार्जर' },
    items: {
      led_bulb: { qty: 3, dayHours: 1, nightHours: 6 },
      ceiling_fan: { qty: 2, dayHours: 6, nightHours: 8 },
      led_tv: { qty: 1, dayHours: 2, nightHours: 3 },
      phone_charger: { qty: 2, dayHours: 2, nightHours: 2 },
    },
  },
  {
    id: 'wfh_desk',
    label: { en: 'WFH Desk', hi: 'WFH डेस्क' },
    subtitle: { en: 'PC, router, fan, 2 bulbs', hi: 'कंप्यूटर, राउटर, पंखा, 2 बल्ब' },
    items: {
      desktop_pc: { qty: 1, dayHours: 8, nightHours: 1 },
      wifi_router: { qty: 1, dayHours: 12, nightHours: 12 },
      ceiling_fan: { qty: 1, dayHours: 8, nightHours: 6 },
      led_bulb: { qty: 2, dayHours: 2, nightHours: 5 },
    },
  },
  {
    id: 'kirana_shop',
    label: { en: 'Kirana / Shop', hi: 'किराना / दुकान' },
    subtitle: { en: '4 tubes, 2 fans, 1 fridge', hi: '4 ट्यूबलाइट, 2 पंखे, 1 फ्रिज' },
    items: {
      tube_light: { qty: 4, dayHours: 6, nightHours: 4 },
      ceiling_fan: { qty: 2, dayHours: 10, nightHours: 2 },
      single_fridge: { qty: 1, dayHours: 8, nightHours: 4 },
    },
  },
  {
    id: 'farm_borewell',
    label: { en: 'Farm / Borewell', hi: 'खेत / बोरवेल' },
    subtitle: { en: '1 HP pump, 2 flood lights', hi: '1 HP पंप, 2 फ्लड लाइट' },
    items: {
      water_pump_1hp: { qty: 1, dayHours: 2, nightHours: 0 },
      flood_light: { qty: 2, dayHours: 0, nightHours: 8 },
    },
  },
];

export function buildSelectionsFromPreset(
  presetId: string,
): Record<string, ApplianceSelection> {
  const preset = PRESETS.find((p) => p.id === presetId);
  if (!preset) return {};

  const result: Record<string, ApplianceSelection> = {};
  for (const [id, cfg] of Object.entries(preset.items)) {
    const item = APPLIANCE_MAP[id];
    if (!item) continue;
    result[id] = {
      id,
      qty: cfg.qty,
      watts: item.defaultWatts,
      dayHours: cfg.dayHours,
      nightHours: cfg.nightHours,
    };
  }
  return result;
}
