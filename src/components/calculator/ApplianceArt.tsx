/**
 * Distinct, meaningful SVG artwork tiles for each appliance type.
 * Designed to look crisp in both Light and Dark themes without repetitive blobs.
 */
export function ApplianceArt({ id, active }: { id: string; active: boolean }) {
  const ringOpacity = active ? 1 : 0.72;

  const themes: Record<string, { bg: string; border: string; fg: string; accent: string }> = {
    led_bulb: { bg: '#FEF3C7', border: '#F59E0B', fg: '#B45309', accent: '#FBBF24' },
    tube_light: { bg: '#FEF9C3', border: '#EAB308', fg: '#854D0E', accent: '#FDE047' },
    flood_light: { bg: '#FFEDD5', border: '#F97316', fg: '#9A3412', accent: '#FB923C' },
    ceiling_fan: { bg: '#CCFBF1', border: '#0D9488', fg: '#115E59', accent: '#2DD4BF' },
    air_cooler: { bg: '#E0F2FE', border: '#0284C7', fg: '#075985', accent: '#38BDF8' },
    single_fridge: { bg: '#E0E7FF', border: '#4F46E5', fg: '#312E81', accent: '#818CF8' },
    deep_freezer: { bg: '#DBEAFE', border: '#2563EB', fg: '#1E3A8A', accent: '#60A5FA' },
    phone_charger: { bg: '#DCFCE7', border: '#16A34A', fg: '#14532D', accent: '#4ADE80' },
    wifi_router: { bg: '#EDE9FE', border: '#7C3AED', fg: '#4C1D95', accent: '#A78BFA' },
    led_tv: { bg: '#F3E8FF', border: '#9333EA', fg: '#581C87', accent: '#C084FC' },
    desktop_pc: { bg: '#E0E7FF', border: '#4338CA', fg: '#312E81', accent: '#6366F1' },
    water_pump_1hp: { bg: '#CFFAFE', border: '#0891B2', fg: '#164E63', accent: '#22D3EE' },
    mixer_grinder: { bg: '#FCE7F3', border: '#DB2777', fg: '#831843', accent: '#F472B6' },
    ac_1ton_inv: { bg: '#E0F2FE', border: '#0EA5E9', fg: '#0C4A6E', accent: '#7DD3FC' },
  };

  const t = themes[id] ?? { bg: '#F1F5F9', border: '#64748B', fg: '#334155', accent: '#10B981' };

  return (
    <div
      className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border-2 transition-transform duration-150"
      style={{
        backgroundColor: t.bg,
        borderColor: active ? t.border : 'transparent',
        opacity: ringOpacity,
      }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 48 48" className="h-10 w-10">
        {id === 'led_bulb' && (
          <g>
            <path d="M24 6v4M11 11l3 3M37 11l-3 3M7 23h4M37 23h4" stroke={t.border} strokeWidth="2.5" strokeLinecap="round" />
            <path d="M24 12a10 10 0 0 0-6 18c1.2 1 2 2.4 2 4h8c0-1.6.8-3 2-4a10 10 0 0 0-6-18Z" fill={t.accent} stroke={t.fg} strokeWidth="2" />
            <rect x="19" y="34" width="10" height="6" rx="2" fill="#94A3B8" stroke={t.fg} strokeWidth="1.5" />
            <path d="M21 22c1-2 5-2 6 0" stroke="#FFF" strokeWidth="2" fill="none" strokeLinecap="round" />
          </g>
        )}

        {id === 'tube_light' && (
          <g>
            <rect x="5" y="18" width="38" height="10" rx="3" fill="#FFF" stroke={t.fg} strokeWidth="2" />
            <rect x="9" y="21" width="30" height="4" rx="2" fill={t.accent} />
            <rect x="4" y="16" width="5" height="14" rx="1.5" fill={t.fg} />
            <rect x="39" y="16" width="5" height="14" rx="1.5" fill={t.fg} />
            <path d="M12 34l-2 4M24 34v5M36 34l2 4" stroke={t.border} strokeWidth="2.5" strokeLinecap="round" />
          </g>
        )}

        {id === 'flood_light' && (
          <g>
            <path d="M14 14h20l6 18H8l6-18Z" fill={t.fg} />
            <path d="M17 17h14l4 12H13l4-12Z" fill={t.accent} />
            <circle cx="20" cy="23" r="1.8" fill="#FFF" />
            <circle cx="28" cy="23" r="1.8" fill="#FFF" />
            <path d="M16 36l-4 6M24 36v7M32 36l4 6" stroke={t.border} strokeWidth="2.5" strokeLinecap="round" />
          </g>
        )}

        {id === 'ceiling_fan' && (
          <g>
            <circle cx="24" cy="24" r="5" fill={t.fg} />
            <path d="M24 19c-4-7-2-13 2-13s6 6 2 13Z" fill={t.accent} stroke={t.fg} strokeWidth="1.5" />
            <path d="M28 26c7 1 13 6 11 10s-9 3-13-4Z" fill={t.accent} stroke={t.fg} strokeWidth="1.5" />
            <path d="M20 26c-4 7-11 8-13 4s4-9 11-10Z" fill={t.accent} stroke={t.fg} strokeWidth="1.5" />
            <circle cx="24" cy="24" r="2" fill="#FFF" />
          </g>
        )}

        {id === 'air_cooler' && (
          <g>
            <rect x="9" y="8" width="30" height="32" rx="4" fill="#FFF" stroke={t.fg} strokeWidth="2" />
            <circle cx="24" cy="21" r="8" fill={t.accent} stroke={t.fg} strokeWidth="1.8" />
            <path d="M24 15v12M18 21h12" stroke="#FFF" strokeWidth="2" strokeLinecap="round" />
            <path d="M14 34h20" stroke={t.fg} strokeWidth="2" strokeLinecap="round" strokeDasharray="3 3" />
          </g>
        )}

        {(id === 'single_fridge' || id === 'deep_freezer') && id === 'single_fridge' && (
          <g>
            <rect x="13" y="6" width="22" height="36" rx="4" fill="#FFF" stroke={t.fg} strokeWidth="2" />
            <line x1="13" y1="19" x2="35" y2="19" stroke={t.fg} strokeWidth="2" />
            <rect x="17" y="11" width="3" height="5" rx="1" fill={t.accent} />
            <rect x="17" y="23" width="3" height="9" rx="1" fill={t.accent} />
            <path d="M26 26l4 2-4 2" stroke={t.border} strokeWidth="1.8" fill="none" strokeLinecap="round" />
          </g>
        )}

        {id === 'deep_freezer' && (
          <g>
            <rect x="6" y="15" width="36" height="22" rx="3" fill="#FFF" stroke={t.fg} strokeWidth="2" />
            <rect x="6" y="15" width="36" height="6" rx="2" fill={t.accent} stroke={t.fg} strokeWidth="2" />
            <rect x="20" y="23" width="8" height="3" rx="1.5" fill={t.fg} />
            <path d="M14 30h4M22 30h4M30 30h4" stroke={t.border} strokeWidth="2" strokeLinecap="round" />
          </g>
        )}

        {id === 'phone_charger' && (
          <g>
            <rect x="15" y="7" width="18" height="34" rx="4" fill="#FFF" stroke={t.fg} strokeWidth="2" />
            <rect x="18" y="11" width="12" height="22" rx="1.5" fill={t.accent} opacity="0.5" />
            <path d="M25 14l-5 8h4l-1 8 5-8h-4l1-8Z" fill={t.fg} />
            <circle cx="24" cy="37" r="1.5" fill={t.fg} />
          </g>
        )}

        {id === 'wifi_router' && (
          <g>
            <path d="M15 26l-2-12M33 26l2-12" stroke={t.fg} strokeWidth="2.5" strokeLinecap="round" />
            <rect x="8" y="26" width="32" height="12" rx="3" fill="#FFF" stroke={t.fg} strokeWidth="2" />
            <circle cx="15" cy="32" r="2" fill="#22C55E" />
            <circle cx="22" cy="32" r="2" fill={t.accent} />
            <path d="M19 13a7 7 0 0 1 10 0M16 9a11 11 0 0 1 16 0" stroke={t.border} strokeWidth="2" fill="none" strokeLinecap="round" />
          </g>
        )}

        {id === 'led_tv' && (
          <g>
            <rect x="6" y="10" width="36" height="23" rx="3" fill={t.fg} />
            <rect x="9" y="13" width="30" height="17" rx="1.5" fill={t.accent} />
            <path d="M20 33l-2 5h12l-2-5" fill="#64748B" stroke={t.fg} strokeWidth="1.5" />
            <path d="M14 25l6-5 6 4 8-7" stroke="#FFF" strokeWidth="2" fill="none" strokeLinecap="round" />
          </g>
        )}

        {id === 'desktop_pc' && (
          <g>
            <rect x="6" y="9" width="26" height="20" rx="2.5" fill={t.fg} />
            <rect x="9" y="12" width="20" height="14" rx="1" fill={t.accent} />
            <path d="M16 29l-1 5h8l-1-5" fill="#64748B" />
            <rect x="34" y="11" width="9" height="25" rx="2" fill="#FFF" stroke={t.fg} strokeWidth="2" />
            <circle cx="38.5" cy="17" r="1.5" fill={t.border} />
            <line x1="36.5" y1="22" x2="40.5" y2="22" stroke={t.fg} strokeWidth="1.5" />
            <line x1="36.5" y1="26" x2="40.5" y2="26" stroke={t.fg} strokeWidth="1.5" />
          </g>
        )}

        {id === 'water_pump_1hp' && (
          <g>
            <rect x="8" y="19" width="22" height="16" rx="4" fill={t.accent} stroke={t.fg} strokeWidth="2" />
            <path d="M12 19v-6h6v6M30 24h7v-6h5" fill="none" stroke={t.fg} strokeWidth="2.5" strokeLinecap="round" />
            <path d="M41 12c0 3-2 4-2 6s4 2 4 0-2-3-2-6Z" fill="#0EA5E9" />
            <line x1="14" y1="24" x2="14" y2="30" stroke={t.fg} strokeWidth="2" />
            <line x1="19" y1="24" x2="19" y2="30" stroke={t.fg} strokeWidth="2" />
          </g>
        )}

        {id === 'mixer_grinder' && (
          <g>
            <path d="M16 11h16l-2 15H18l-2-15Z" fill={t.accent} stroke={t.fg} strokeWidth="2" />
            <rect x="14" y="26" width="20" height="13" rx="3" fill="#FFF" stroke={t.fg} strokeWidth="2" />
            <circle cx="24" cy="32.5" r="3.5" fill={t.border} />
            <path d="M19 8h10" stroke={t.fg} strokeWidth="2.5" strokeLinecap="round" />
          </g>
        )}

        {id === 'ac_1ton_inv' && (
          <g>
            <rect x="5" y="12" width="38" height="16" rx="4" fill="#FFF" stroke={t.fg} strokeWidth="2" />
            <line x1="9" y1="23" x2="39" y2="23" stroke={t.fg} strokeWidth="2" />
            <rect x="33" y="16" width="6" height="3" rx="1" fill={t.accent} />
            <path d="M14 31c0 3-3 4-2 7M24 31c0 3-2 4-1 7M34 31c0 3-3 4-2 7" stroke={t.border} strokeWidth="2.2" fill="none" strokeLinecap="round" />
          </g>
        )}

        {!themes[id] && (
          <g>
            <rect x="10" y="10" width="28" height="28" rx="6" fill={t.accent} opacity="0.25" stroke={t.fg} strokeWidth="2" />
            <path d="M26 14l-9 12h7l-2 8 9-12h-7l2-8Z" fill={t.fg} />
          </g>
        )}
      </svg>
    </div>
  );
}
