import {
  BATTERY_UNIT_RATES_INR,
  DEFAULT_RATES_INR,
  getInverterRateINR,
} from '../data/marketRates.ts';
import type { CalculatorState, SizingSummary } from '../types/calculator.ts';
import type { BomLineItem, QuoteAuditResult, QuoteState } from '../types/quote.ts';

export function buildBomItems(
  calc: CalculatorState,
  sizing: SizingSummary,
  quote: QuoteState,
): BomLineItem[] {
  const o = quote.rateOverrides ?? {};
  const totalWatts = sizing.panelCount * sizing.panelWatts;
  const dcMetersTotal = Math.max(0, quote.dcCableMeters) * 2; // Positive + Negative
  const acMeters = Math.max(0, quote.acCableMeters);

  return [
    {
      key: 'panels',
      label: {
        en: `Solar Panels (${sizing.panelWatts}W Mono PERC / Bifacial)`,
        hi: `सोलर पैनल (${sizing.panelWatts}W मोनो PERC / बाईफेशियल)`,
      },
      quantity: totalWatts,
      unit: { en: 'W', hi: 'W' },
      unitRateINR: o.panels ?? DEFAULT_RATES_INR.panels,
    },
    {
      key: 'inverter',
      label: {
        en: `Inverter / PCU (${sizing.inverterKva || 0} kVA ${calc.topology})`,
        hi: `इन्वर्टर / PCU (${sizing.inverterKva || 0} kVA)`,
      },
      quantity: sizing.inverterVA > 0 ? 1 : 0,
      unit: { en: 'unit', hi: 'नग' },
      unitRateINR:
        o.inverter ?? getInverterRateINR(sizing.inverterVA || 0, calc.topology),
    },
    {
      key: 'batteries',
      label: {
        en:
          calc.batteryType === 'lithium'
            ? 'Lithium LiFePO4 Battery (12.8V 100Ah)'
            : 'Tubular Lead-Acid Battery (12V 150Ah)',
        hi:
          calc.batteryType === 'lithium'
            ? 'लिथियम LiFePO4 बैटरी (12.8V 100Ah)'
            : 'ट्यूबलर लेड-एसिड बैटरी (12V 150Ah)',
      },
      quantity: sizing.batteryCount,
      unit: { en: 'unit', hi: 'नग' },
      unitRateINR: o.batteries ?? BATTERY_UNIT_RATES_INR[calc.batteryType],
    },
    {
      key: 'structure',
      label: {
        en: 'Mounting Structure (GI / Elevated)',
        hi: 'माउंटिंग स्टैंड (GI / ऊंचा स्ट्रक्चर)',
      },
      quantity: sizing.systemKw,
      unit: { en: 'kW', hi: 'kW' },
      unitRateINR: o.structure ?? DEFAULT_RATES_INR.structure,
    },
    {
      key: 'dc_cable',
      label: {
        en: `DC Solar Cable 4 sq mm (${quote.dcCableMeters}m × 2 +/−)`,
        hi: `DC सोलर तार 4 sq mm (${quote.dcCableMeters}मी × 2 +/−)`,
      },
      quantity: dcMetersTotal,
      unit: { en: 'm', hi: 'मी.' },
      unitRateINR: o.dc_cable ?? DEFAULT_RATES_INR.dc_cable,
    },
    {
      key: 'ac_cable',
      label: {
        en: 'AC Wire & Conduit',
        hi: 'AC तार और पाइप (Conduit)',
      },
      quantity: acMeters,
      unit: { en: 'm', hi: 'मी.' },
      unitRateINR: o.ac_cable ?? DEFAULT_RATES_INR.ac_cable,
    },
    {
      key: 'safety_kit',
      label: {
        en: 'Safety Kit (ACDB, DCDB, Earthing, LA)',
        hi: 'सुरक्षा किट (ACDB, DCDB, अर्थिंग, LA)',
      },
      quantity: sizing.panelCount > 0 ? 1 : 0,
      unit: { en: 'set', hi: 'सेट' },
      unitRateINR: o.safety_kit ?? DEFAULT_RATES_INR.safety_kit,
    },
    {
      key: 'installation',
      label: {
        en: 'Installation, Transport & Net Meter',
        hi: 'फिटिंग, ट्रांसपोर्ट और नेट मीटर',
      },
      quantity: sizing.panelCount > 0 ? 1 : 0,
      unit: { en: 'flat', hi: 'एकमुश्त' },
      unitRateINR: o.installation ?? DEFAULT_RATES_INR.installation,
    },
  ];
}

export function evaluateQuoteAudit(
  bomItems: BomLineItem[],
  sizing: SizingSummary,
  quote: QuoteState,
): QuoteAuditResult {
  const bomTotalINR = Math.round(
    bomItems.reduce((sum, item) => sum + item.quantity * item.unitRateINR, 0),
  );
  const calculatedKw = sizing.systemKw;

  const hasVendorKw = quote.vendorSystemKw > 0;
  const hasVendorQuote = quote.vendorQuoteINR > 0;

  if (!hasVendorKw && !hasVendorQuote) {
    return {
      bomTotalINR,
      calculatedKw,
      oversizeFlag: false,
      oversizePercent: 0,
      estimatedExtraKwCostINR: 0,
      priceInflationFlag: false,
      priceGapINR: 0,
      priceGapPercent: 0,
      verdict: 'empty',
    };
  }

  const panelRate = bomItems.find((i) => i.key === 'panels')?.unitRateINR ?? DEFAULT_RATES_INR.panels;
  const structRate =
    bomItems.find((i) => i.key === 'structure')?.unitRateINR ?? DEFAULT_RATES_INR.structure;

  const oversizeFlag =
    hasVendorKw && calculatedKw > 0 && quote.vendorSystemKw > calculatedKw * 1.3;
  const oversizePercent =
    hasVendorKw && calculatedKw > 0
      ? Math.round(((quote.vendorSystemKw - calculatedKw) / calculatedKw) * 100)
      : 0;
  const estimatedExtraKwCostINR =
    hasVendorKw && calculatedKw > 0 && quote.vendorSystemKw > calculatedKw
      ? Math.round((quote.vendorSystemKw - calculatedKw) * (panelRate * 1000 + structRate))
      : 0;

  const priceInflationFlag =
    hasVendorQuote && bomTotalINR > 0 && quote.vendorQuoteINR > bomTotalINR * 1.18;
  const priceGapINR =
    hasVendorQuote && bomTotalINR > 0
      ? Math.round(quote.vendorQuoteINR - bomTotalINR)
      : 0;
  const priceGapPercent =
    hasVendorQuote && bomTotalINR > 0
      ? Math.round(((quote.vendorQuoteINR - bomTotalINR) / bomTotalINR) * 100)
      : 0;

  let verdict: QuoteAuditResult['verdict'] = 'fair';
  if (oversizeFlag || priceInflationFlag) {
    verdict = 'flagged';
  } else if (
    (hasVendorQuote && Math.abs(priceGapPercent) > 15) ||
    (hasVendorKw && oversizePercent > 15)
  ) {
    verdict = 'caution';
  }

  return {
    bomTotalINR,
    calculatedKw,
    oversizeFlag,
    oversizePercent,
    estimatedExtraKwCostINR,
    priceInflationFlag,
    priceGapINR,
    priceGapPercent,
    verdict,
  };
}
