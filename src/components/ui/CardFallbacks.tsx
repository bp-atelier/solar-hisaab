import {
  BatteryCharging,
  Cable,
  Droplets,
  Fan,
  Home,
  Lamp,
  Lightbulb,
  Monitor,
  Refrigerator,
  ShieldAlert,
  Smartphone,
  Snowflake,
  Store,
  Sun,
  Tv,
  Utensils,
  Wifi,
  Wind,
  Zap,
} from 'lucide-react';

export type FallbackKind =
  | 'home'
  | 'panels'
  | 'battery'
  | 'wiring'
  | 'inverter'
  | 'audit'
  | 'led_bulb'
  | 'tube_light'
  | 'flood_light'
  | 'ceiling_fan'
  | 'air_cooler'
  | 'single_fridge'
  | 'deep_freezer'
  | 'phone_charger'
  | 'wifi_router'
  | 'led_tv'
  | 'desktop_pc'
  | 'water_pump_1hp'
  | 'mixer_grinder'
  | 'ac_1ton_inv'
  | 'shop'
  | 'farm';

export function CutoutFallback({ kind }: { kind: FallbackKind }) {
  const cls = 'h-7 w-7';
  switch (kind) {
    case 'panels':
      return <Sun className={cls} style={{ color: 'var(--accent-amber)' }} strokeWidth={2} />;
    case 'battery':
      return (
        <BatteryCharging
          className={cls}
          style={{ color: 'var(--accent-emerald)' }}
          strokeWidth={2}
        />
      );
    case 'wiring':
      return <Cable className={cls} style={{ color: 'var(--accent-teal)' }} strokeWidth={2} />;
    case 'inverter':
      return <Zap className={cls} style={{ color: 'var(--accent-indigo)' }} strokeWidth={2} />;
    case 'audit':
      return <ShieldAlert className={cls} style={{ color: 'var(--accent-rose)' }} strokeWidth={2} />;
    case 'led_bulb':
      return <Lightbulb className={cls} style={{ color: 'var(--accent-amber)' }} strokeWidth={2} />;
    case 'tube_light':
      return <Lamp className={cls} style={{ color: 'var(--accent-amber)' }} strokeWidth={2} />;
    case 'flood_light':
      return <Sun className={cls} style={{ color: 'var(--accent-amber)' }} strokeWidth={2} />;
    case 'ceiling_fan':
      return <Fan className={cls} style={{ color: 'var(--accent-teal)' }} strokeWidth={2} />;
    case 'air_cooler':
      return <Wind className={cls} style={{ color: 'var(--accent-teal)' }} strokeWidth={2} />;
    case 'single_fridge':
    case 'deep_freezer':
      return <Refrigerator className={cls} style={{ color: 'var(--accent-indigo)' }} strokeWidth={2} />;
    case 'phone_charger':
      return <Smartphone className={cls} style={{ color: 'var(--accent-emerald)' }} strokeWidth={2} />;
    case 'wifi_router':
      return <Wifi className={cls} style={{ color: 'var(--accent-indigo)' }} strokeWidth={2} />;
    case 'led_tv':
      return <Tv className={cls} style={{ color: 'var(--accent-indigo)' }} strokeWidth={2} />;
    case 'desktop_pc':
      return <Monitor className={cls} style={{ color: 'var(--accent-indigo)' }} strokeWidth={2} />;
    case 'water_pump_1hp':
      return <Droplets className={cls} style={{ color: 'var(--accent-teal)' }} strokeWidth={2} />;
    case 'mixer_grinder':
      return <Utensils className={cls} style={{ color: 'var(--accent-amber)' }} strokeWidth={2} />;
    case 'ac_1ton_inv':
      return <Snowflake className={cls} style={{ color: 'var(--accent-teal)' }} strokeWidth={2} />;
    case 'shop':
      return <Store className={cls} style={{ color: 'var(--accent-amber)' }} strokeWidth={2} />;
    case 'farm':
      return <Droplets className={cls} style={{ color: 'var(--accent-emerald)' }} strokeWidth={2} />;
    case 'home':
    default:
      return <Home className={cls} style={{ color: 'var(--accent-teal)' }} strokeWidth={2} />;
  }
}

export function SceneBackdropFallback({ kind }: { kind: FallbackKind }) {
  const family =
    kind === 'led_bulb' || kind === 'tube_light' || kind === 'flood_light' || kind === 'panels'
      ? 'panels'
      : kind === 'ceiling_fan' || kind === 'air_cooler' || kind === 'ac_1ton_inv' || kind === 'battery'
        ? 'battery'
        : kind === 'single_fridge' || kind === 'deep_freezer' || kind === 'wifi_router' || kind === 'led_tv' || kind === 'desktop_pc' || kind === 'inverter'
          ? 'inverter'
          : kind === 'audit'
            ? 'audit'
            : kind === 'wiring' || kind === 'water_pump_1hp' || kind === 'mixer_grinder'
              ? 'wiring'
              : 'home';

  const palette: Record<string, { bg1: string; bg2: string; accent: string; line: string }> = {
    home: {
      bg1: 'var(--pill-emerald-bg)',
      bg2: 'var(--pill-teal-bg)',
      accent: 'var(--accent-teal)',
      line: 'var(--accent-emerald)',
    },
    panels: {
      bg1: 'var(--pill-amber-bg)',
      bg2: 'var(--pill-emerald-bg)',
      accent: 'var(--accent-amber)',
      line: 'var(--accent-teal)',
    },
    battery: {
      bg1: 'var(--pill-emerald-bg)',
      bg2: 'var(--pill-neutral-bg)',
      accent: 'var(--accent-emerald)',
      line: 'var(--accent-amber)',
    },
    wiring: {
      bg1: 'var(--pill-teal-bg)',
      bg2: 'var(--pill-indigo-bg)',
      accent: 'var(--accent-teal)',
      line: 'var(--accent-indigo)',
    },
    inverter: {
      bg1: 'var(--pill-indigo-bg)',
      bg2: 'var(--pill-teal-bg)',
      accent: 'var(--accent-indigo)',
      line: 'var(--accent-teal)',
    },
    audit: {
      bg1: 'var(--pill-rose-bg)',
      bg2: 'var(--pill-amber-bg)',
      accent: 'var(--accent-rose)',
      line: 'var(--accent-amber)',
    },
  };

  const p = palette[family];

  return (
    <svg
      viewBox="0 0 180 112"
      preserveAspectRatio="xMaxYMid slice"
      className="h-full w-full"
      aria-hidden="true"
    >
      <rect width="180" height="112" fill={p.bg1} />
      <circle cx="150" cy="24" r="46" fill={p.bg2} opacity="0.85" />

      {family === 'home' && (
        <g opacity="0.68">
          <path d="M58 64 L112 34 L164 64 Z" fill={p.accent} opacity="0.32" />
          <rect x="72" y="62" width="76" height="44" rx="4" fill={p.accent} opacity="0.22" />
          <path d="M88 44 L126 24 L138 30 L100 50 Z" fill={p.line} opacity="0.75" />
          <circle cx="148" cy="22" r="10" fill="#F59E0B" opacity="0.7" />
        </g>
      )}

      {family === 'panels' && (
        <g opacity="0.68">
          <circle cx="146" cy="24" r="13" fill={p.accent} opacity="0.65" />
          <path d="M64 90 L94 46 L168 46 L142 90 Z" fill={p.line} opacity="0.45" />
          <path
            d="M80 68 H154 M104 46 L86 90 M130 46 L112 90"
            stroke="#FFFFFF"
            strokeWidth="2"
            opacity="0.6"
          />
        </g>
      )}

      {family === 'battery' && (
        <g opacity="0.66">
          <rect x="86" y="34" width="60" height="56" rx="8" fill={p.accent} opacity="0.34" />
          <rect x="98" y="26" width="12" height="8" rx="2" fill={p.accent} opacity="0.55" />
          <rect x="122" y="26" width="12" height="8" rx="2" fill={p.accent} opacity="0.55" />
          <path d="M118 48 L108 64 H118 L113 78 L126 60 H117 Z" fill={p.line} />
        </g>
      )}

      {(family === 'wiring' || family === 'inverter' || family === 'audit') && (
        <g opacity="0.64">
          <path
            d="M42 78 C74 78, 78 36, 114 36 S144 74, 174 52"
            fill="none"
            stroke={p.accent}
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray="10 7"
          />
          <circle cx="114" cy="36" r="6" fill={p.accent} />
          <circle cx="146" cy="58" r="5" fill={p.line} />
        </g>
      )}
    </svg>
  );
}
