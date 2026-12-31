import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  type ReactNode,
} from 'react';
import { buildSelectionsFromPreset } from '../data/appliances';
import { computeSizing } from '../engine/solarMath';
import { dictionaries } from '../i18n';
import type { TranslationDict } from '../i18n/en';
import type { Language, TabId, Theme } from '../types/app';
import type {
  ApplianceSelection,
  CalculatorState,
  CustomAppliance,
  SizingSummary,
} from '../types/calculator';
import type { DiagramState } from '../types/diagram';
import type { QuoteState } from '../types/quote';

export const STORAGE_KEY = 'solar_hisaab_state_v1';

export interface AppState {
  version: 1;
  language: Language;
  theme: Theme;
  activeTab: TabId;
  calculatorState: CalculatorState;
  diagramState: DiagramState;
  quoteState: QuoteState;
}

const initialSelections = buildSelectionsFromPreset('small_home');

const initialCalculatorState: CalculatorState = {
  topology: 'off-grid',
  regionPreset: 'central',
  customSunHours: 4.5,
  customLossPercent: null,
  batteryType: 'lead_acid',
  selectedPanelWatts: 550,
  activePresetId: 'small_home',
  selections: initialSelections,
  customAppliances: [],
  electricityBill: {
    monthlyUnits: 150,
    ratePerUnit: 7.5,
    additionalCharges: 220,
  },
};

const initialSizing = computeSizing(initialCalculatorState);

export const DEFAULT_APP_STATE: AppState = {
  version: 1,
  language: 'en',
  theme: 'light',
  activeTab: 'calculator',
  calculatorState: initialCalculatorState,
  diagramState: {
    topology: initialCalculatorState.topology,
    panelPlacement: 'roof_low',
    batteryLocation: 'veranda_shaded',
    timeOfDay: 'sunny_day',
    panelCount: initialSizing.panelCount || 3,
    batteryCount: initialSizing.batteryCount,
    inverterKva: initialSizing.inverterKva || 2,
    hasRoofShade: false,
    showLabels: true,
  },
  quoteState: {
    vendorSystemKw: 0,
    vendorQuoteINR: 0,
    includeSubsidyNote: true,
    dcCableMeters: 8,
    acCableMeters: 10,
    rateOverrides: {},
  },
};

function safeLoadState(): AppState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_APP_STATE;
    const parsed = JSON.parse(raw) as Partial<AppState>;
    if (!parsed || typeof parsed !== 'object') return DEFAULT_APP_STATE;

    const language: Language = parsed.language === 'hi' ? 'hi' : 'en';
    const theme: Theme = parsed.theme === 'dark' ? 'dark' : 'light';
    const validTabs: TabId[] = ['calculator', 'layout', 'quote', 'wiki'];
    const activeTab: TabId =
      parsed.activeTab && validTabs.includes(parsed.activeTab)
        ? parsed.activeTab
        : 'calculator';

    const loadedCalc: CalculatorState = {
      ...DEFAULT_APP_STATE.calculatorState,
      ...(parsed.calculatorState ?? {}),
    };
    // If upgrading from Phase 1 empty selections and no activePresetId was intentionally cleared
    const hasAnySelection = Object.keys(loadedCalc.selections ?? {}).length > 0;
    if (!hasAnySelection && loadedCalc.activePresetId === 'small_home') {
      loadedCalc.selections = buildSelectionsFromPreset('small_home');
    }

    return {
      version: 1,
      language,
      theme,
      activeTab,
      calculatorState: loadedCalc,
      diagramState: {
        ...DEFAULT_APP_STATE.diagramState,
        ...(parsed.diagramState ?? {}),
      },
      quoteState: {
        ...DEFAULT_APP_STATE.quoteState,
        ...(parsed.quoteState ?? {}),
      },
    };
  } catch {
    return DEFAULT_APP_STATE;
  }
}

export type AppAction =
  | { type: 'SET_LANGUAGE'; language: Language }
  | { type: 'TOGGLE_LANGUAGE' }
  | { type: 'SET_THEME'; theme: Theme }
  | { type: 'TOGGLE_THEME' }
  | { type: 'SET_TAB'; tab: TabId }
  | { type: 'UPDATE_CALCULATOR'; patch: Partial<CalculatorState> }
  | { type: 'APPLY_PRESET'; presetId: string }
  | { type: 'CLEAR_APPLIANCES' }
  | { type: 'SET_APPLIANCE_SELECTION'; id: string; selection: ApplianceSelection }
  | { type: 'ADD_CUSTOM_APPLIANCE'; appliance: CustomAppliance; qty?: number }
  | { type: 'UPDATE_CUSTOM_APPLIANCE'; id: string; patch: Partial<CustomAppliance> }
  | { type: 'DELETE_CUSTOM_APPLIANCE'; id: string }
  | { type: 'SYNC_CALC_TO_DIAGRAM'; switchTab?: boolean }
  | { type: 'SYNC_CALC_TO_QUOTE'; switchTab?: boolean }
  | { type: 'UPDATE_DIAGRAM'; patch: Partial<DiagramState> }
  | { type: 'APPLY_DIAGRAM_AND_OPEN'; patch: Partial<DiagramState> }
  | { type: 'UPDATE_QUOTE'; patch: Partial<QuoteState> }
  | { type: 'IMPORT_STATE'; state: Partial<AppState> }
  | { type: 'RESET_STATE' };

function syncDiagramFromCalc(
  diagramState: DiagramState,
  calc: CalculatorState,
): DiagramState {
  const sizing = computeSizing(calc);
  return {
    ...diagramState,
    topology: calc.topology,
    panelCount: sizing.panelCount,
    batteryCount: sizing.batteryCount,
    inverterKva: sizing.inverterKva,
  };
}

function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'SET_LANGUAGE':
      return { ...state, language: action.language };
    case 'TOGGLE_LANGUAGE':
      return { ...state, language: state.language === 'en' ? 'hi' : 'en' };
    case 'SET_THEME':
      return { ...state, theme: action.theme };
    case 'TOGGLE_THEME':
      return { ...state, theme: state.theme === 'light' ? 'dark' : 'light' };
    case 'SET_TAB':
      return { ...state, activeTab: action.tab };
    case 'UPDATE_CALCULATOR': {
      const nextCalc = { ...state.calculatorState, ...action.patch };
      return {
        ...state,
        calculatorState: nextCalc,
        diagramState: syncDiagramFromCalc(state.diagramState, nextCalc),
      };
    }
    case 'APPLY_PRESET': {
      const nextCalc: CalculatorState = {
        ...state.calculatorState,
        activePresetId: action.presetId,
        selections: buildSelectionsFromPreset(action.presetId),
      };
      return {
        ...state,
        calculatorState: nextCalc,
        diagramState: syncDiagramFromCalc(state.diagramState, nextCalc),
      };
    }
    case 'CLEAR_APPLIANCES': {
      const nextCalc: CalculatorState = {
        ...state.calculatorState,
        activePresetId: null,
        selections: {},
      };
      return {
        ...state,
        calculatorState: nextCalc,
        diagramState: syncDiagramFromCalc(state.diagramState, nextCalc),
      };
    }
    case 'SET_APPLIANCE_SELECTION': {
      const nextSelections = { ...state.calculatorState.selections };
      if (action.selection.qty <= 0) {
        delete nextSelections[action.id];
      } else {
        nextSelections[action.id] = action.selection;
      }
      const nextCalc: CalculatorState = {
        ...state.calculatorState,
        activePresetId: null,
        selections: nextSelections,
      };
      return {
        ...state,
        calculatorState: nextCalc,
        diagramState: syncDiagramFromCalc(state.diagramState, nextCalc),
      };
    }
    case 'ADD_CUSTOM_APPLIANCE': {
      const existing = state.calculatorState.customAppliances ?? [];
      const qty = action.qty ?? 1;
      const nextSelections = { ...state.calculatorState.selections };
      if (qty > 0) {
        nextSelections[action.appliance.id] = {
          id: action.appliance.id,
          qty,
          watts: action.appliance.watts,
          dayHours: action.appliance.defaultDayHours,
          nightHours: action.appliance.defaultNightHours,
        };
      }
      const nextCalc: CalculatorState = {
        ...state.calculatorState,
        activePresetId: null,
        customAppliances: [...existing, action.appliance],
        selections: nextSelections,
      };
      return {
        ...state,
        calculatorState: nextCalc,
        diagramState: syncDiagramFromCalc(state.diagramState, nextCalc),
      };
    }
    case 'UPDATE_CUSTOM_APPLIANCE': {
      const existing = state.calculatorState.customAppliances ?? [];
      const nextCustom = existing.map((c) =>
        c.id === action.id ? { ...c, ...action.patch } : c,
      );
      const nextSelections = { ...state.calculatorState.selections };
      if (nextSelections[action.id] && action.patch.watts !== undefined) {
        nextSelections[action.id] = {
          ...nextSelections[action.id],
          watts: action.patch.watts,
        };
      }
      const nextCalc: CalculatorState = {
        ...state.calculatorState,
        customAppliances: nextCustom,
        selections: nextSelections,
      };
      return {
        ...state,
        calculatorState: nextCalc,
        diagramState: syncDiagramFromCalc(state.diagramState, nextCalc),
      };
    }
    case 'DELETE_CUSTOM_APPLIANCE': {
      const existing = state.calculatorState.customAppliances ?? [];
      const nextCustom = existing.filter((c) => c.id !== action.id);
      const nextSelections = { ...state.calculatorState.selections };
      delete nextSelections[action.id];
      const nextCalc: CalculatorState = {
        ...state.calculatorState,
        customAppliances: nextCustom,
        selections: nextSelections,
      };
      return {
        ...state,
        calculatorState: nextCalc,
        diagramState: syncDiagramFromCalc(state.diagramState, nextCalc),
      };
    }
    case 'SYNC_CALC_TO_DIAGRAM':
      return {
        ...state,
        diagramState: syncDiagramFromCalc(state.diagramState, state.calculatorState),
        activeTab: action.switchTab ? 'layout' : state.activeTab,
      };
    case 'SYNC_CALC_TO_QUOTE':
      return {
        ...state,
        diagramState: syncDiagramFromCalc(state.diagramState, state.calculatorState),
        activeTab: action.switchTab ? 'quote' : state.activeTab,
      };
    case 'UPDATE_DIAGRAM':
      return {
        ...state,
        diagramState: { ...state.diagramState, ...action.patch },
      };
    case 'APPLY_DIAGRAM_AND_OPEN':
      return {
        ...state,
        diagramState: { ...state.diagramState, ...action.patch },
        activeTab: 'layout',
      };
    case 'UPDATE_QUOTE':
      return {
        ...state,
        quoteState: { ...state.quoteState, ...action.patch },
      };
    case 'IMPORT_STATE': {
      const nextCalc: CalculatorState = {
        ...state.calculatorState,
        ...(action.state.calculatorState ?? {}),
      };
      const nextDiagram: DiagramState = {
        ...state.diagramState,
        ...(action.state.diagramState ?? {}),
      };
      const nextQuote: QuoteState = {
        ...state.quoteState,
        ...(action.state.quoteState ?? {}),
      };
      return {
        ...state,
        calculatorState: nextCalc,
        diagramState: nextDiagram,
        quoteState: nextQuote,
      };
    }
    case 'RESET_STATE':
      return {
        ...DEFAULT_APP_STATE,
        language: state.language,
        theme: state.theme,
      };
    default:
      return state;
  }
}

interface AppContextValue {
  state: AppState;
  sizing: SizingSummary;
  t: TranslationDict;
  dispatch: React.Dispatch<AppAction>;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, undefined, safeLoadState);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', state.theme);
    document.documentElement.lang = state.language;
    const metaTheme = document.getElementById('meta-theme-color');
    if (metaTheme) {
      metaTheme.setAttribute(
        'content',
        state.theme === 'dark' ? '#111318' : '#FAF8F5',
      );
    }
  }, [state.theme, state.language]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      } catch {
        // Ignore quota/private-mode errors gracefully
      }
    }, 300);
    return () => window.clearTimeout(timer);
  }, [state]);

  const sizing = useMemo(
    () => computeSizing(state.calculatorState),
    [state.calculatorState],
  );

  const value = useMemo<AppContextValue>(
    () => ({
      state,
      sizing,
      t: dictionaries[state.language],
      dispatch,
    }),
    [state, sizing],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useAppStore(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useAppStore must be used inside <AppProvider>');
  }
  return ctx;
}
