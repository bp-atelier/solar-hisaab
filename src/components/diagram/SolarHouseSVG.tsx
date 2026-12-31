import { useAppStore } from '../../store/useAppStore';
import type { DiagramState, PlacementMetrics } from '../../types/diagram';

interface SolarHouseSVGProps {
  diagram: DiagramState;
  metrics: PlacementMetrics;
}

const INVERTER_ANCHORS: Record<
  DiagramState['batteryLocation'],
  { x: number; y: number }
> = {
  veranda_shaded: { x: 182, y: 315 },
  store_room_vented: { x: 472, y: 315 },
  sealed_sun_box: { x: 595, y: 365 },
};

export function SolarHouseSVG({ diagram, metrics }: SolarHouseSVGProps) {
  const { state, t } = useAppStore();
  const isDark = state.theme === 'dark';
  const labels = t.diagram.svgLabels;

  const isNight = diagram.timeOfDay === 'night';
  const isCloudy = diagram.timeOfDay === 'cloudy_day';
  const hasBats = diagram.topology !== 'on-grid' && diagram.batteryCount > 0;
  const showGridLine = diagram.topology !== 'off-grid';

  const visiblePanels = Math.min(Math.max(diagram.panelCount, 0), 8);
  const overflowPanels = Math.max(0, diagram.panelCount - 8);

  // Panel array anchor coordinates
  const panelBaseY =
    diagram.panelPlacement === 'ground_yard'
      ? 390
      : diagram.panelPlacement === 'roof_elevated'
        ? 145
        : 175;
  const panelStartX = diagram.panelPlacement === 'ground_yard' ? 635 : 155;
  const panelStepX = diagram.panelPlacement === 'ground_yard' ? 16 : 44;
  const panelWidth = diagram.panelPlacement === 'ground_yard' ? 28 : 38;
  const panelTiltH = diagram.panelPlacement === 'ground_yard' ? 26 : 22;

  const panelJunction = {
    x:
      diagram.panelPlacement === 'ground_yard'
        ? panelStartX + Math.min(visiblePanels, 6) * 10
        : panelStartX + Math.max(1, visiblePanels) * (panelStepX * 0.5),
    y: panelBaseY - 4,
  };

  const inv = INVERTER_ANCHORS[diagram.batteryLocation];
  const homeDb = { x: 325, y: 245 };
  const poleTop = { x: 45, y: 165 };

  // Orthogonal pre-computed wire paths snapping cleanly to anchors
  const dcPath =
    diagram.panelPlacement === 'ground_yard'
      ? diagram.batteryLocation === 'sealed_sun_box'
        ? `M ${panelJunction.x} ${panelJunction.y} V 402 H ${inv.x} V ${inv.y + 15}`
        : `M ${panelJunction.x} ${panelJunction.y} V 426 H ${inv.x} V ${inv.y + 24}`
      : `M ${panelJunction.x} ${panelJunction.y} V 196 H ${inv.x} V ${inv.y - 20}`;

  const batteryWirePath = `M ${inv.x - 10} ${inv.y + 12} V ${inv.y + 42}`;
  const acHomePath =
    diagram.batteryLocation === 'veranda_shaded'
      ? `M ${inv.x + 18} ${inv.y - 10} H 248 V ${homeDb.y} H ${homeDb.x}`
      : diagram.batteryLocation === 'store_room_vented'
        ? `M ${inv.x - 18} ${inv.y - 10} H 400 V ${homeDb.y} H ${homeDb.x}`
        : `M ${inv.x} ${inv.y - 18} V 206 H ${homeDb.x} V ${homeDb.y}`;

  const gridPath =
    diagram.batteryLocation === 'veranda_shaded'
      ? `M ${poleTop.x} ${poleTop.y} H 145 V ${inv.y - 14} H ${inv.x - 18}`
      : `M ${poleTop.x} ${poleTop.y} H 130 V 212 H ${inv.x} V ${inv.y - 18}`;

  const dcDuration =
    metrics.activeFlows.solarToInverterDC === 'fast' ? '1.1s' : '2.4s';

  const wallFill = isDark ? '#252A36' : '#F6EFE4';
  const wallStroke = isDark ? '#475569' : '#B8A894';
  const roomFill = isDark ? '#1D222C' : '#FFFFFF';
  const groundFill = isDark ? '#18231C' : '#DCEBD6';
  const roofFill = isDark ? '#333B4C' : '#D9CFC1';
  const textInk = isDark ? '#E5E7EB' : '#1E293B';
  const mutedInk = isDark ? '#9CA3AF' : '#64748B';

  const acActive = metrics.activeFlows.inverterToHomeAC === 'active';

  return (
    <svg
      viewBox="0 0 800 500"
      preserveAspectRatio="xMidYMid meet"
      role="img"
      aria-label={t.diagram.svgAria}
      className="h-auto w-full rounded-2xl border"
      style={{
        borderColor: 'var(--border-subtle)',
        backgroundColor: isDark ? '#121622' : '#EBF4FA',
      }}
    >
      {/* LAYER 0: Defs (Gradients & Markers) */}
      <defs>
        <linearGradient id="sky-sunny" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={isDark ? '#1E3A5F' : '#BAE6FD'} />
          <stop offset="100%" stopColor={isDark ? '#152238' : '#F0F9FF'} />
        </linearGradient>
        <linearGradient id="sky-cloudy" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={isDark ? '#2A303C' : '#CBD5E1'} />
          <stop offset="100%" stopColor={isDark ? '#1A1E27' : '#F1F5F9'} />
        </linearGradient>
        <linearGradient id="sky-night" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0F172A" />
          <stop offset="100%" stopColor="#1E293B" />
        </linearGradient>
        <linearGradient id="panel-glass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#0F766E" />
          <stop offset="55%" stopColor="#115E59" />
          <stop offset="100%" stopColor="#0E7490" />
        </linearGradient>
        <radialGradient id="heat-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#EF4444" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#EF4444" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="bulb-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FBBF24" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#FBBF24" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* LAYER 1: Sky & Environment */}
      <g id="layer-sky-env">
        <rect
          x="0"
          y="0"
          width="800"
          height="410"
          fill={
            isNight
              ? 'url(#sky-night)'
              : isCloudy
                ? 'url(#sky-cloudy)'
                : 'url(#sky-sunny)'
          }
        />

        {/* Sun / Moon */}
        {isNight ? (
          <g>
            <circle cx="670" cy="68" r="24" fill="#E2E8F0" />
            <circle cx="679" cy="62" r="20" fill="#0F172A" />
            <circle cx="190" cy="48" r="2" fill="#F8FAFC" opacity="0.8" />
            <circle cx="310" cy="36" r="1.8" fill="#F8FAFC" opacity="0.7" />
            <circle cx="520" cy="54" r="2.2" fill="#F8FAFC" opacity="0.8" />
            <circle cx="730" cy="96" r="1.6" fill="#F8FAFC" opacity="0.75" />
          </g>
        ) : (
          <g>
            <circle
              cx="660"
              cy="66"
              r="34"
              fill={isCloudy ? '#FDE68A' : '#F59E0B'}
              opacity={isCloudy ? '0.45' : '0.28'}
            />
            <circle
              cx="660"
              cy="66"
              r="22"
              fill={isCloudy ? '#FCD34D' : '#F59E0B'}
            />
            {isCloudy && (
              <g fill={isDark ? '#64748B' : '#FFFFFF'} opacity="0.92">
                <ellipse cx="635" cy="78" rx="34" ry="18" />
                <ellipse cx="672" cy="82" rx="30" ry="15" />
                <ellipse cx="260" cy="62" rx="44" ry="18" />
                <ellipse cx="295" cy="68" rx="30" ry="14" />
              </g>
            )}
          </g>
        )}

        {/* Ground plane */}
        <rect x="0" y="410" width="800" height="90" fill={groundFill} />
        <line
          x1="0"
          y1="410"
          x2="800"
          y2="410"
          stroke={isDark ? '#2D4234' : '#9DC291'}
          strokeWidth="3"
        />

        {/* Optional shade tree / water tank simulation */}
        {diagram.hasRoofShade && (
          <g opacity="0.95">
            {/* Tall shade tree on left casting shadow onto roof */}
            <rect x="108" y="210" width="16" height="200" rx="4" fill="#78350F" />
            <circle cx="122" cy="175" r="46" fill="#15803D" opacity="0.88" />
            <circle cx="152" cy="186" r="32" fill="#166534" opacity="0.85" />
            {/* Cast shadow triangle across roof panels */}
            <polygon
              points="135,135 280,185 135,185"
              fill="#0F172A"
              opacity="0.28"
            />
          </g>
        )}
      </g>

      {/* LAYER 2: House Architectural Cutaway */}
      <g id="layer-house-cutaway">
        {/* Street Electricity Pole */}
        <rect x="40" y="135" width="10" height="275" rx="2" fill={isDark ? '#475569' : '#64748B'} />
        <line x1="20" y1="152" x2="70" y2="152" stroke={isDark ? '#64748B' : '#475569'} strokeWidth="5" strokeLinecap="round" />
        <circle cx="28" cy="152" r="4" fill="#94A3B8" />
        <circle cx="62" cy="152" r="4" fill="#94A3B8" />

        {/* Main house shell */}
        <rect
          x="130"
          y="185"
          width="400"
          height="225"
          rx="4"
          fill={wallFill}
          stroke={wallStroke}
          strokeWidth="3"
        />

        {/* Flat concrete terrace slab + parapet */}
        <rect x="122" y="181" width="416" height="14" rx="3" fill={roofFill} stroke={wallStroke} strokeWidth="2" />
        <rect x="124" y="169" width="10" height="14" rx="2" fill={roofFill} stroke={wallStroke} strokeWidth="1.5" />
        <rect x="526" y="169" width="10" height="14" rx="2" fill={roofFill} stroke={wallStroke} strokeWidth="1.5" />

        {/* Left Veranda (open shaded x:130..235) */}
        <rect
          x="136"
          y="198"
          width="96"
          height="208"
          fill={isDark ? '#1B2029' : '#EDE4D7'}
          opacity="0.9"
        />
        {/* Veranda front pillar */}
        <rect x="132" y="195" width="10" height="215" fill={roofFill} stroke={wallStroke} strokeWidth="1.5" />

        {/* Center Living Room (x:235..415) */}
        <rect
          x="235"
          y="198"
          width="178"
          height="208"
          fill={roomFill}
          stroke={wallStroke}
          strokeWidth="2"
        />

        {/* Right Store Room (x:415..530) */}
        <rect
          x="415"
          y="198"
          width="111"
          height="208"
          fill={isDark ? '#181C24' : '#F2EFEA'}
          stroke={wallStroke}
          strokeWidth="2"
        />
        {/* Small vent window on store room */}
        <rect
          x="498"
          y="220"
          width="24"
          height="20"
          rx="2"
          fill={isNight ? '#0F172A' : '#BAE6FD'}
          stroke={wallStroke}
          strokeWidth="1.5"
        />
        <line x1="510" y1="220" x2="510" y2="240" stroke={wallStroke} strokeWidth="1.2" />

        {/* Living Room Home Loads: Bulb + Ceiling Fan + TV */}
        {/* Glowing bulb */}
        {acActive && <circle cx="272" cy="222" r="24" fill="url(#bulb-glow)" />}
        <line x1="272" y1="198" x2="272" y2="215" stroke={wallStroke} strokeWidth="2" />
        <circle
          cx="272"
          cy="222"
          r="8"
          fill={acActive ? '#FBBF24' : isDark ? '#334155' : '#CBD5E1'}
          stroke={acActive ? '#D97706' : wallStroke}
          strokeWidth="1.5"
        />

        {/* Ceiling fan */}
        <line x1="352" y1="198" x2="352" y2="220" stroke={wallStroke} strokeWidth="3" />
        <g>
          <ellipse
            cx="352"
            cy="223"
            rx={acActive ? '26' : '22'}
            ry="4"
            fill={acActive ? '#14B8A6' : '#94A3B8'}
            opacity={acActive ? '0.85' : '0.6'}
          />
          <circle cx="352" cy="223" r="6" fill={isDark ? '#334155' : '#475569'} />
        </g>

        {/* Main DB box inside living room */}
        <rect
          x={homeDb.x - 14}
          y={homeDb.y - 12}
          width="28"
          height="24"
          rx="4"
          fill={acActive ? '#0F766E' : '#64748B'}
        />
        <text
          x={homeDb.x}
          y={homeDb.y + 4}
          textAnchor="middle"
          fontSize="10"
          fontWeight="700"
          fill="#FFFFFF"
        >
          DB
        </text>

        {/* Simple Sofa + TV silhouette in Living Room */}
        <rect x="262" y="346" width="54" height="32" rx="4" fill="#1E293B" stroke={wallStroke} strokeWidth="2" />
        <rect x="267" y="351" width="44" height="22" rx="2" fill={acActive ? '#38BDF8' : '#334155'} opacity={acActive ? '0.55' : '0.4'} />
        <rect x="282" y="378" width="14" height="26" fill={wallStroke} opacity="0.5" />
        <rect x="336" y="372" width="60" height="34" rx="6" fill={isDark ? '#334155' : '#C8B6A6'} />

        {/* Ground yard marker pad (x:560..760) */}
        <rect x="560" y="406" width="208" height="8" rx="2" fill={isDark ? '#2A3441' : '#C9C0B3'} />

        {/* Outdoor unshaded sun box housing */}
        {diagram.batteryLocation === 'sealed_sun_box' && (
          <g>
            <rect
              x="565"
              y="338"
              width="60"
              height="68"
              rx="6"
              fill={isDark ? '#3B1D1D' : '#FEE2E2'}
              stroke="#DC2626"
              strokeWidth="2.5"
            />
            <rect x="562" y="332" width="66" height="8" rx="2" fill="#991B1B" />
          </g>
        )}
      </g>

      {/* LAYER 3: Equipment (Panels, Inverter, Battery Rack) */}
      <g id="layer-equipment">
        {/* Elevated roof stand legs */}
        {diagram.panelPlacement === 'roof_elevated' && visiblePanels > 0 && (
          <g stroke={isDark ? '#94A3B8' : '#475569'} strokeWidth="3">
            {Array.from({ length: visiblePanels }).map((_, idx) => {
              const px = panelStartX + idx * panelStepX + panelWidth * 0.5;
              return (
                <line key={`leg-${idx}`} x1={px} y1={panelBaseY} x2={px} y2={181} />
              );
            })}
          </g>
        )}

        {/* Solar Panel Array */}
        {Array.from({ length: visiblePanels }).map((_, idx) => {
          const px = panelStartX + idx * panelStepX;
          return (
            <g key={`panel-${idx}`}>
              {/* Support strut */}
              {diagram.panelPlacement === 'ground_yard' && (
                <line
                  x1={px + 14}
                  y1={panelBaseY}
                  x2={px + 14}
                  y2={406}
                  stroke="#475569"
                  strokeWidth="3"
                />
              )}
              <polygon
                points={`${px},${panelBaseY} ${px + 12},${panelBaseY - panelTiltH} ${px + panelWidth},${panelBaseY - panelTiltH} ${px + panelWidth - 10},${panelBaseY}`}
                fill="url(#panel-glass)"
                stroke={isDark ? '#5EEAD4' : '#0F172A'}
                strokeWidth="1.2"
              />
              <line
                x1={px + 6}
                y1={panelBaseY - panelTiltH * 0.5}
                x2={px + panelWidth - 4}
                y2={panelBaseY - panelTiltH * 0.5}
                stroke="#CCFBF1"
                strokeWidth="0.9"
                opacity="0.7"
              />
            </g>
          );
        })}

        {/* +N overflow badge if >8 panels */}
        {overflowPanels > 0 && (
          <g>
            <rect
              x={panelStartX + visiblePanels * panelStepX - 4}
              y={panelBaseY - 28}
              width="34"
              height="20"
              rx="10"
              fill="#F59E0B"
            />
            <text
              x={panelStartX + visiblePanels * panelStepX + 13}
              y={panelBaseY - 14}
              textAnchor="middle"
              fontSize="11"
              fontWeight="800"
              fill="#FFFFFF"
            >
              +{overflowPanels}
            </text>
          </g>
        )}

        {/* Roof capacity warning dashed outline */}
        {metrics.roofCapacityWarning && (
          <rect
            x="140"
            y={panelBaseY - 34}
            width="380"
            height="42"
            rx="8"
            fill="none"
            stroke="#EF4444"
            strokeWidth="2.5"
            strokeDasharray="6 5"
          />
        )}

        {/* Inverter / PCU Box */}
        <rect
          x={inv.x - 20}
          y={inv.y - 20}
          width="40"
          height="32"
          rx="5"
          fill={isDark ? '#312E81' : '#4338CA'}
          stroke={isDark ? '#A5B4FC' : '#1E1B4B'}
          strokeWidth="2"
        />
        <rect x={inv.x - 12} y={inv.y - 12} width="24" height="9" rx="2" fill="#A5F3FC" opacity="0.85" />
        <circle cx={inv.x - 8} cy={inv.y + 4} r="2.2" fill="#34D399" />
        <circle cx={inv.x} cy={inv.y + 4} r="2.2" fill="#FBBF24" />
        <circle cx={inv.x + 8} cy={inv.y + 4} r="2.2" fill={acActive ? '#34D399' : '#64748B'} />

        {/* Battery Rack (hidden for On-Grid) */}
        {hasBats && (
          <g>
            {Array.from({ length: Math.min(diagram.batteryCount, 4) }).map((_, i) => {
              const col = i % 2;
              const row = Math.floor(i / 2);
              const bx = inv.x - 22 + col * 24;
              const by = inv.y + 28 + row * 24;
              return (
                <g key={`bat-${i}`}>
                  <rect
                    x={bx}
                    y={by}
                    width="20"
                    height="20"
                    rx="3"
                    fill={isDark ? '#14532D' : '#15803D'}
                    stroke={isDark ? '#6EE7B7' : '#052E16'}
                    strokeWidth="1.5"
                  />
                  <rect x={bx + 4} y={by - 3} width="4" height="3" fill="#F59E0B" />
                  <rect x={bx + 12} y={by - 3} width="4" height="3" fill="#EF4444" />
                </g>
              );
            })}
          </g>
        )}
      </g>

      {/* LAYER 4: Wire Paths & Animated Energy Flow */}
      <g id="layer-wire-paths" fill="none" strokeLinecap="round" strokeLinejoin="round">
        {/* Static conduits */}
        <path d={dcPath} stroke="#F59E0B" strokeWidth="5" opacity="0.22" />
        {hasBats && <path d={batteryWirePath} stroke="#F59E0B" strokeWidth="5" opacity="0.22" />}
        <path d={acHomePath} stroke="#14B8A6" strokeWidth="5" opacity="0.22" />
        {showGridLine && <path d={gridPath} stroke="#6366F1" strokeWidth="5" opacity="0.22" />}

        {/* Animated DC Flow: Solar -> Inverter */}
        {metrics.activeFlows.solarToInverterDC !== 'none' && (
          <path
            d={dcPath}
            stroke="#F59E0B"
            strokeWidth="3.5"
            className="flow-dash"
            style={{ ['--flow-duration' as string]: dcDuration }}
          />
        )}

        {/* Animated Battery Charge / Discharge */}
        {metrics.activeFlows.inverterToBatteryDC !== 'none' && (
          <path
            d={batteryWirePath}
            stroke="#F59E0B"
            strokeWidth="3.5"
            className={
              metrics.activeFlows.inverterToBatteryDC === 'discharging'
                ? 'flow-dash flow-dash-reverse'
                : 'flow-dash'
            }
            style={{ ['--flow-duration' as string]: '1.4s' }}
          />
        )}

        {/* Animated AC Home Power */}
        {acActive && (
          <path
            d={acHomePath}
            stroke="#14B8A6"
            strokeWidth="3.5"
            className="flow-dash"
            style={{ ['--flow-duration' as string]: '1.2s' }}
          />
        )}

        {/* Animated Grid Exchange */}
        {showGridLine && metrics.activeFlows.gridExchangeAC !== 'none' && (
          <path
            d={gridPath}
            stroke={
              metrics.activeFlows.gridExchangeAC === 'exporting'
                ? '#10B981'
                : '#6366F1'
            }
            strokeWidth="3.5"
            className={
              metrics.activeFlows.gridExchangeAC === 'exporting'
                ? 'flow-dash flow-dash-reverse'
                : 'flow-dash'
            }
            style={{ ['--flow-duration' as string]: '1.5s' }}
          />
        )}
      </g>

      {/* LAYER 5: Airflow & Heat States */}
      <g id="layer-airflow-heat">
        {metrics.airflowStatus === 'good' && (
          <g
            fill="none"
            stroke="#38BDF8"
            strokeWidth="2.5"
            strokeLinecap="round"
            opacity="0.85"
          >
            <path d={`M ${inv.x - 42} ${inv.y + 40} Q ${inv.x - 16} ${inv.y + 28} ${inv.x + 12} ${inv.y + 38}`} />
            <path d={`M ${inv.x - 42} ${inv.y + 56} Q ${inv.x - 16} ${inv.y + 44} ${inv.x + 16} ${inv.y + 54}`} />
          </g>
        )}

        {metrics.airflowStatus === 'caution' && (
          <g
            fill="none"
            stroke="#F59E0B"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeDasharray="5 4"
            opacity="0.9"
          >
            <path d={`M ${inv.x + 28} ${inv.y - 34} Q ${inv.x + 36} ${inv.y - 60} ${inv.x + 48} ${inv.y - 84}`} />
            <path d={`M ${inv.x + 14} ${inv.y - 34} Q ${inv.x + 22} ${inv.y - 58} ${inv.x + 32} ${inv.y - 78}`} />
          </g>
        )}

        {metrics.airflowStatus === 'danger' && (
          <g>
            <circle cx="595" cy="370" r="48" fill="url(#heat-glow)" />
            <g fill="none" stroke="#EF4444" strokeWidth="3" strokeLinecap="round" opacity="0.9">
              <path d="M578 328 Q572 312 580 298 Q586 286 578 274" />
              <path d="M595 326 Q589 310 597 296 Q603 284 595 272" />
              <path d="M612 328 Q606 312 614 298 Q620 286 612 274" />
            </g>
            <rect x="569" y="246" width="52" height="22" rx="11" fill="#DC2626" />
            <text
              x="595"
              y="261"
              textAnchor="middle"
              fontSize="11"
              fontWeight="800"
              fill="#FFFFFF"
            >
              {labels.heatWarn}
            </text>
          </g>
        )}
      </g>

      {/* LAYER 6: Toggleable Annotations & Callout Pills */}
      {diagram.showLabels && (
        <g id="layer-annotations" fontSize="11" fontWeight="700">
          {/* Room zone captions */}
          <text x="45" y="432" textAnchor="middle" fill={mutedInk}>
            {labels.streetPole}
          </text>
          <text x="184" y="432" textAnchor="middle" fill={mutedInk}>
            {labels.veranda}
          </text>
          <text x="324" y="432" textAnchor="middle" fill={mutedInk}>
            {labels.livingRoom}
          </text>
          <text x="470" y="432" textAnchor="middle" fill={mutedInk}>
            {labels.storeRoom}
          </text>
          <text x="678" y="432" textAnchor="middle" fill={mutedInk}>
            {labels.groundYard}
          </text>

          {/* DC wire length pill */}
          <g>
            <rect
              x="290"
              y="102"
              width="124"
              height="24"
              rx="12"
              fill="#FEF3C7"
              stroke="#F59E0B"
              strokeWidth="1.5"
            />
            <text x="352" y="118" textAnchor="middle" fill="#78350F">
              {labels.dcTag} → ~{metrics.dcCableMeters}m
            </text>
          </g>

          {/* Footprint pill */}
          <g>
            <rect
              x="426"
              y="102"
              width="118"
              height="24"
              rx="12"
              fill={metrics.roofCapacityWarning ? '#FEE2E2' : '#E8F5E9'}
              stroke={metrics.roofCapacityWarning ? '#EF4444' : '#15803D'}
              strokeWidth="1.5"
            />
            <text
              x="485"
              y="118"
              textAnchor="middle"
              fill={metrics.roofCapacityWarning ? '#7F1D1D' : '#14532D'}
            >
              {metrics.roofCapacityWarning
                ? labels.overflow
                : `~${metrics.requiredAreaSqFt} sq ft`}
            </text>
          </g>

          {/* AC pill */}
          <g>
            <rect
              x="286"
              y="268"
              width="80"
              height="22"
              rx="11"
              fill="#CCFBF1"
              stroke="#14B8A6"
              strokeWidth="1.5"
            />
            <text x="326" y="283" textAnchor="middle" fill="#134E4A">
              {labels.acTag} ~{metrics.acCableMeters}m
            </text>
          </g>

          {/* Shade warning badge */}
          {diagram.hasRoofShade && (
            <g>
              <rect x="86" y="110" width="68" height="22" rx="11" fill="#166534" />
              <text x="120" y="125" textAnchor="middle" fill="#FFFFFF">
                {labels.shadeTree}
              </text>
            </g>
          )}

          {/* Inverter tag */}
          <text x={inv.x} y={inv.y - 26} textAnchor="middle" fill={textInk} fontSize="10">
            {labels.inverter}
          </text>
        </g>
      )}
    </svg>
  );
}
