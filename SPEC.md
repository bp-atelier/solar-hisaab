# SPEC.md — Solar Hisaab (सोलर हिसाब)

## 1. Product Overview & Architectural Constraints

**Solar Hisaab** is an offline-first, bilingual (English / Hindi) Progressive Web App (PWA) designed to help non-technical Indian homeowners, villagers, small shopkeepers, farmers, and remote workers understand solar setups, calculate actual load requirements, visualize physical installation constraints (space, wiring, heat/airflow), and audit vendor quotes against over-sizing or hidden markups.

### Non-Negotiable Engineering Rules

* **Zero Backend / Local-First:** No authentication, no accounts, no remote API calls, no analytics/tracking, and no advertisements. Every calculation, diagram, and wiki entry runs 100% client-side offline.
* **Tech Stack:** React + TypeScript + Vite, Tailwind CSS, `vite-plugin-pwa` (Workbox precaching all routes, JSON data, and local WebP assets), Lucide icons (`lucide-react`), and pure inline SVG + CSS animations for the 2D diagram. **Do not install Three.js, Babylon.js, Canvas physics engines, or heavy chart libraries.**
* **Bilingual Parity (EN / HI):** Every visible string, appliance label, diagram annotation, alert badge, and wiki depth layer must exist in both English (`en`) and Hindi (`hi`) via a static dictionary (`src/i18n/`) with an instant header toggle. No untranslated technical jargon in Level 1 screens.
* **Dual Theme System:**
* **Light Theme (Default):** Soft, warm crayonic pastel surfaces (`#FAF8F5` canvas, `#FFFFFF` elevated cards, `#E8F5E9` / `#FEF3C7` soft semantic pills, `#1E293B` crisp ink).
* **Dark Theme:** Dim, classy Gothic slate/charcoal surfaces (`#111318` canvas, `#1A1D24` elevated cards, muted emerald/amber accents, `#E5E7EB` high-contrast text, zero pure `#000000` harshness).


* **Mobile-First & Low-Literacy Friendly:** Minimum `44px × 44px` tap targets, large visual icons, generous spacing, and optional browser-native `window.speechSynthesis` read-aloud buttons on summary cards and Wiki Depth-1 explanations (gracefully hidden if unsupported).

---

## 2. Visual Design System & Card Grammar

The primary UI pattern uses **photo-backed horizontal cards** (modeled after clean catalog apps) so text-heavy topics never look bland or intimidating:

| Card Element | Specification |
| --- | --- |
| **Container** | Rounded `16px–20px`, soft border (`1px solid var(--border-subtle)`), subtle elevation shadow in light mode. |
| **Left Anchor** | `56px × 56px` circular or soft-rounded container with a clean WebP cutout/icon of the equipment or appliance. |
| **Center Stack** | Bold 1-line title (`16px–18px`), 1-line plain-language hook (`13px`, muted ink), and 1 compact semantic pill badge (e.g., `~₹18k–₹24k`, `Shade Needed`, `3 Layers Deep`). |
| **Right Visual** | Contextual WebP scene photograph aligned right, masked with a smooth CSS linear-gradient fade (`mask-image: linear-gradient(to left, black 55%, transparent 100%)`) seamlessly blending into the card background, topped by a circular chevron `>` button. |
| **Asset Budget** | All card thumbnails and scene backdrops stored locally in `public/assets/webp/` (each image `< 45 KB`, total image payload `< 1.5 MB`) with SVG silhouette fallbacks so broken images never render. |

### Navigation Shell

* **Top Header (Sticky, Minimal):** App logo/title (`Solar Hisaab`), live compact setup pill (e.g., `1.65 kW • Est. ₹1.05L`), `EN / हिं` toggle, and Light/Dark toggle.
* **Primary Navigation (4 Tabs — Bottom bar on mobile, left rail/top segmented bar on desktop):**
1. `Calculator` (हिसाब) — Visual load & rough cost estimator.
2. `Layout` (नक्शा) — Animated 2D house, cable flow, and airflow/heat diagram.
3. `Quote Check` (कोटेशन जांच) — Editable BOM & vendor anti-scam auditor.
4. `Wiki` (जानकारी) — Searchable, progressive-depth nested guide.



---

## 3. Core Functional Specifications

### Tab 1: Visual Load Calculator (`CalculatorTab`)

Designed so a first-time user can estimate hardware needs without knowing what a Watt, Volt, or Amp is.

* **One-Tap Presets (Top horizontal scroll strip):**
* `Small Home` (3 LED Bulbs, 2 Ceiling Fans, 1 TV, 2 Phone Chargers)
* `WFH Desk` (1 Desktop PC + Monitor, 1 Wi-Fi Router, 1 Ceiling Fan, 2 LED Bulbs)
* `Kirana / Shop` (4 Tube Lights, 2 Fans, 1 Single-Door Fridge / Deep Freezer)
* `Farm / Borewell` (1 HP Water Pump, 2 Flood Lights)


* **Appliance Selector Cards:** Photo-backed cards grouped lightly (Cooling, Lighting, Work/Home, Heavy). Each card features:
* `-` / `count` / `+` stepper.
* Simple Day/Night usage chips (`Day: 4h`, `Night: 6h` — tappable presets: `2h / 4h / 8h / 12h`, plus an optional "Edit Watts" drawer tucked behind a subtle gear icon for advanced users).


* **System Goal Toggle (3 visual cards):**
* `Power Cut Backup (Off-Grid)` — Panels + Inverter + Battery.
* `Cut Electricity Bill (On-Grid)` — Panels + Grid Inverter, no battery, needs DISCOM net meter.
* `Both (Hybrid)` — Panels + Hybrid Inverter + Battery.


* **Deterministic Sizing Engine (`src/engine/solarMath.ts`):**
* `peakLoadW = sum(qty * watts * surgeFactor)` where `surgeFactor = 1.0` for resistive/electronics, `1.5` for fridges/coolers, `2.0` for submersible pumps.
* `dailyWh = sum(qty * watts * (dayHours + nightHours))`
* `nightWh = sum(qty * watts * nightHours)`
* `recommendedInverterVA = ceilToStandardVA((peakLoadW * 1.25) / 0.8)` (snapped to common Indian tiers: `850VA, 1100VA, 1500VA, 2kVA, 3kVA, 5kVA, 7.5kVA, 10kVA`).
* `panelKwRaw = dailyWh / (sunHours * systemEfficiency * 1000)` where `sunHours = 4.5` (editable regional preset: North/West India `5.0`, Central `4.5`, Cloudy/Hills `3.8`), `systemEfficiency = 0.75` (Off-Grid/Hybrid) or `0.82` (On-Grid).
* `panelCount = ceil((panelKwRaw * 1000) / selectedPanelWattage)` (default `550W` Mono PERC/Bifacial plate).
* `batteryCount` (for Off-Grid / Hybrid only):
* Tubular Lead-Acid (12V 150Ah): usable energy per battery = `12 * 150 * 0.60 * 0.85 = 918 Wh`.
* Lithium LiFePO4 (12.8V 100Ah): usable energy per battery = `12.8 * 100 * 0.85 * 0.90 = 979 Wh`.
* Enforce system voltage alignment (12V = 1 bat, 24V = 2 bats, 48V = 4 bats for ≥3kVA inverters).




* **Plain-Language Result Banner:**
* Displays physical item counts first: e.g., **"3 Solar Plates (550W) + 2 Batteries + 1 Inverter (2 kVA)"** alongside an estimated INR range.
* Primary CTA buttons: **"See On House Diagram →"** (switches to Tab 2 pre-populated), **"Check a Vendor Quote →"** (populates Tab 3 BOM), and **"Copy Summary for WhatsApp"** (formats clean EN/HI plain-text breakdown).



---

### Tab 2: Layout & Flow — 2D Animated House & Airflow Animator (`LayoutTab`)

This module replaces abstract 3D primitives with a clean, flat 2D architectural elevation cutaway of a typical Indian single-story concrete/brick home (`pukka makaan` with flat terrace, veranda, store room, living room, side yard, and street electricity pole).

#### 1. TypeScript State Contract (`src/types/diagram.ts`)

```ts
export type SystemTopology = 'off-grid' | 'on-grid' | 'hybrid';
export type PanelPlacement = 'roof_low' | 'roof_elevated' | 'ground_yard';
export type BatteryLocation = 'veranda_shaded' | 'store_room_vented' | 'sealed_sun_box';
export type TimeOfDay = 'sunny_day' | 'cloudy_day' | 'night';

export interface DiagramState {
  topology: SystemTopology;
  panelPlacement: PanelPlacement;
  batteryLocation: BatteryLocation;
  timeOfDay: TimeOfDay;
  panelCount: number;        // Synced from Calculator (clamped visually 1..12, shows "+N" badge if >12)
  batteryCount: number;      // Synced from Calculator (0 if on-grid)
  inverterKva: number;
  hasRoofShade: boolean;     // Toggleable tree/water-tank shadow simulation
  showLabels: boolean;       // Toggle plain-language callouts
}

export interface PlacementMetrics {
  dcCableMeters: number;     // Auto-derived from panelPlacement -> batteryLocation/inverter
  acCableMeters: number;     // Auto-derived from inverter -> main distribution board / grid pole
  requiredAreaSqFt: number;  // panelCount * 28 sq ft (approx 550W plate + walk clearance)
  roofCapacityWarning: boolean; // True if panelCount > 6 on single-story roof (~180 sq ft usable)
  airflowStatus: 'good' | 'caution' | 'danger';
  heatRiskMessageKey: string; // i18n key explaining heat/ventilation impact
  voltageDropWarning: boolean; // True if dcCableMeters > 15m on 12V/24V system
  activeFlows: {
    solarToInverterDC: 'none' | 'slow' | 'fast';
    inverterToBatteryDC: 'none' | 'charging' | 'discharging';
    inverterToHomeAC: 'none' | 'active';
    gridExchangeAC: 'none' | 'importing' | 'exporting';
  };
}

```

#### 2. Fixed SVG Coordinate & Layer Contract (`src/components/diagram/SolarHouseSVG.tsx`)

* **Canvas:** Responsive `<svg viewBox="0 0 800 500" preserveAspectRatio="xMidYMid meet" role="img" aria-label="...">`.
* **Coordinate Zones (Strict spatial layout so wires always snap cleanly to anchor nodes):**
* Sky & Sun/Moon Arc: `y: 0..145`
* Flat Terrace / Roof Surface: `x: 130..530, y: 185` (Roof usable width `400px`)
* Ground Yard (Right side of house): `x: 560..760, y: 410`
* House Interior Rooms (`y: 195..410`):
* Left Veranda (`veranda_shaded`): `x: 130..235`
* Center Living Room (Home Loads — Fan, Bulb, TV): `x: 235..415`
* Right Store Room (`store_room_vented`): `x: 415..530`


* Outdoor Unshaded Box (`sealed_sun_box`): `x: 565..625, y: 345..410` (exposed to sun)
* Street Electricity Pole (Grid): `x: 45, y: 120..410`


* **Strict `<g>` Layer Stack (Bottom to Top Z-Order):**
1. `<defs>`: Linear gradients (sky day/night, panel glass sheen, heat glow), arrow `<marker>` definitions (`#arrow-dc`, `#arrow-ac`, `#arrow-grid`), and subtle drop shadows.
2. `<g id="layer-sky-env">`: Dynamic sky backdrop (`sunny_day` warm blue, `cloudy_day` soft grey, `night` deep indigo), animated sun/moon icon, optional shade tree/water-tank silhouette when `hasRoofShade === true`.
3. `<g id="layer-house-cutaway">`: Flat crisp architectural cutaway of the 1-story house (walls, terrace parapet, veranda pillar, interior ceiling fan & bulb icons that visually spin/glow when powered, street grid pole).
4. `<g id="layer-equipment">`:
* **Panel Array Group:** Dynamically renders `Math.min(panelCount, 8)` angled 2D plate silhouettes scaled proportionally to the house roof or ground rack. Switches height for `roof_low` vs `roof_elevated` (showing walking space underneath). Displays a red footprint overflow indicator if `roofCapacityWarning === true`.
* **Inverter & Battery Rack:** Renders at the exact anchor coordinate of `batteryLocation` (for `on-grid`, inverter mounts near the main distribution board and battery rack is hidden).


5. `<g id="layer-wire-paths">`:
* Pre-computed orthogonal/rounded SVG `<path>` anchors connecting Panel Junction → Inverter → Battery → Home DB → Street Pole.
* **Static Under-Wire:** Thin muted conduit stroke (`stroke-width: 5`, opacity `0.25`).
* **Animated Energy Flow Overlay:** Dashed `<path>` using CSS `@keyframes dashFlow` (`stroke-dashoffset` animation):
* **DC Current:** Amber (`#F59E0B`), `stroke-dasharray: 10 8`.
* **AC Home Current:** Teal (`#14B8A6`), `stroke-dasharray: 10 8`.
* **Grid Import/Export:** Indigo (`#6366F1`) importing / Emerald (`#10B981`) exporting.
* Flow direction reverses cleanly via `animation-direction: reverse` (e.g., Battery charging vs. discharging, Grid importing vs. exporting).
* Speed scales cleanly (`1.2s` fast sunny, `2.6s` slow cloudy, hidden when `none`).
* Respect `prefers-reduced-motion: reduce` by pausing dash animation while retaining directional arrows.




6. `<g id="layer-airflow-heat">`:
* **Good Airflow (`veranda_shaded` or `store_room_vented`):** Gentle animated blue/mint curved breeze paths entering and exiting around the battery/inverter.
* **Danger / Heat Trap (`sealed_sun_box`):** Pulsing red/orange heat shimmer waves (`#EF4444`) radiating from the enclosure + animated thermometer badge showing battery life degradation warning.


7. `<g id="layer-annotations">`: Toggleable pill labels showing live `DC →` / `AC ↔` tags, estimated cable run (`~14m DC wire`), and footprint (`~112 sq ft`).



#### 3. Deterministic Placement & Airflow Rules (`src/engine/diagramRules.ts`)

* **DC Wire Length Calculation:**
* `roof_low` → `veranda_shaded`: `8m` | `store_room_vented`: `10m` | `sealed_sun_box`: `14m`
* `roof_elevated` → add `+2m` vertical drop.
* `ground_yard` → `veranda_shaded`: `22m` (triggers `voltageDropWarning` on 12V/24V) | `store_room_vented`: `12m` | `sealed_sun_box`: `6m`.


* **Airflow & Heat Rules:**
* `veranda_shaded`: `good` — "Cool, shaded, cross-breeze. Best battery lifespan."
* `store_room_vented`: `caution` if `batteryCount >= 2` (lead-acid gases need exhaust/window), else `good`.
* `sealed_sun_box`: `danger` — "Heat trap! Every +10°C above 25°C can cut lead-acid battery life nearly in half and cause inverter thermal tripping."


* **Sync Button:** Tapping **"Apply Wire Lengths to Quote Checker"** pushes the calculated `dcCableMeters` and `acCableMeters` straight into Tab 3.

---

### Tab 3: Quote Checker & Anti-Scam BOM Auditor (`QuoteCheckerTab`)

Built for shopkeepers, farmers, and homeowners holding a vendor's paper/WhatsApp quotation.

* **Two-Column Comparison Flow (Stacked cleanly on mobile):**
1. **Your Needs vs. Vendor's Pitch:** User inputs the vendor's pitched system size (e.g., `5 kW`) and lump-sum quote (e.g., `₹3,40,000`).
2. **Editable Bill of Materials (BOM) Table:** Pre-populated from Tab 1 + Tab 2 with realistic, editable Indian market defaults:



| Line Item | Quantity Formula / Source | Unit | Editable Default Rate (INR) |
| --- | --- | --- | --- |
| Solar Panels (Mono PERC / Bifacial) | Total Watts from Calculator | per Watt | `₹30` |
| Inverter / PCU | Matched kVA tier | per Unit | Tier lookup (e.g., 2kVA `₹18,000`) |
| Batteries (Lead-Acid / Lithium) | Count from Calculator | per Unit | `₹15,500` (150Ah Tubular) |
| Mounting Structure (GI / Elevated) | System kW (or manual kg) | per kW | `₹7,500` |
| DC Solar Cable (4 sq mm) | `dcCableMeters * 2` (pos+neg) | per Meter | `₹65` |
| AC Wire & Conduit | `acCableMeters` | per Meter | `₹55` |
| Safety Kit (ACDB, DCDB, Earthing, LA) | 1 set | per Set | `₹6,500` |
| Installation, Transport & Net Meter | System kW / Flat | Flat | `₹8,000` |

* **Anti-Scam Reality Check Engine (`src/engine/quoteAudit.ts`):**
* **Oversize Flag:** If `vendorKw > calculatedKw * 1.30`, show an amber/red warning card: *"Vendor is pitching X kW, but your appliances only need Y kW. You may be paying ~₹Z extra for capacity you won't use."*
* **Price Inflation Flag:** If `vendorQuote > bomTotal * 1.18`, flag the rupee gap and list the top 3 vendor tricks to ask about (e.g., *"Ask for panel brand/wattage, DC cable thickness in sq mm, and GI structure weight in kg written on the bill"*).
* **Fair Quote Badge:** If within `±15%` of BOM total and properly sized, display a green reassurance card.
* **Subsidy Note (Optional Toggle):** Simple non-binding toggle for *PM Surya Ghar* On-Grid residential subsidy awareness (clearly marked *"On-Grid residential only; verify current rules on official portal"*—never hardcoded as guaranteed cash).



---

### Tab 4: Wiki — Progressive-Depth Nested Guide (`WikiTab`)

* **Top Instant Search:** Filters across both English and Hindi titles, keywords, and common local terms (e.g., searching `"bijli"`, `"taar"`, `"plate"`, `"subsidy"`, `"battery"` works immediately offline).
* **Category Grid (`01.jpg` Card Style):** Core chapters rendered as photo-backed horizontal cards:
1. `Solar Plates (Panels)` — Mono vs. Poly vs. Bifacial, shading traps.
2. `Inverters & PCUs` — On-Grid vs. Off-Grid vs. Hybrid, MPPT vs. PWM.
3. `Batteries & Backup` — Tubular Lead-Acid vs. Lithium, heat & airflow, DoD.
4. `Wires, Stands & Safety` — Wire gauge (sq mm), DC voltage drop, Earthing & Lightning Arrestor.
5. `Vendor Red Flags` — Oversizing, missing datasheets, thin wires, fake warranties.


* **Nested Encapsulation UI (3 Progressive Depths):**
* Tapping a chapter opens a clean sheet/view showing **Depth 1** immediately, with expandable accordion/drawer pills for deeper layers so users stop whenever they feel satisfied:



```ts
export interface LocalizedText {
  en: string;
  hi: string;
}

export interface WikiNode {
  id: string;
  category: 'panels' | 'inverters' | 'batteries' | 'wiring' | 'scams';
  thumbWebp: string;
  backdropWebp: string;
  pillBadge: LocalizedText;
  title: LocalizedText;
  subtitle: LocalizedText;
  searchTags: string[]; // Includes Hinglish phonetic tags like "taar", "pankha", "bijli"
  depth1_eli5: {
    analogy: LocalizedText;      // Max 2-3 short sentences, zero jargon
    visualRuleOfThumb: LocalizedText;
  };
  depth2_practical: {
    comparisonTable?: {
      headers: LocalizedText[];
      rows: LocalizedText[][];
    };
    buyingAdvice: LocalizedText[];
  };
  depth3_deepDive: {
    technicalExplanation: LocalizedText;
    vendorTraps: LocalizedText[];
    relatedDiagramPreset?: Partial<DiagramState>; // Deep-link to Tab 2 to see concept live
  };
}

```

---

## 4. State Management, Storage & Portability

* **Global Client Store:** Single React Context + `useReducer` (or lightweight `zustand`) holding `{ language, theme, calculatorState, diagramState, quoteState }`.
* **Local Persistence:** Debounced autosave (`300ms`) to `localStorage` under a versioned key (`solar_hisaab_state_v1`) with safe schema migration/fallback on parse error.
* **Export / Backup:**
* **"Copy for WhatsApp"**: Plain-text formatted estimate (load list, recommended hardware, BOM total, vendor gap) for sharing with family or local electricians.
* **"Save / Load Project (.json)"**: Export and re-import custom quotes/appliances offline with zero cloud storage.


* **About & Support Drawer:** Standard lightweight info modal accessed from the header info icon (About the app, Privacy promise: *"100% offline, zero tracking"*, Contact/Feedback link, and Support/Tip link).

---

## 5. Repository & File Architecture

```text
solar-hisaab/
├── public/
│   ├── manifest.webmanifest
│   └── assets/webp/           # Optimized <45KB cutouts & right-fade scene photos
├── src/
│   ├── main.tsx
│   ├── App.tsx
│   ├── index.css              # Theme CSS variables (pastel light + Gothic dark) + @keyframes dashFlow
│   ├── types/
│   │   ├── calculator.ts
│   │   ├── diagram.ts
│   │   ├── quote.ts
│   │   └── wiki.ts
│   ├── data/
│   │   ├── appliances.ts      # Default Indian household/shop/farm catalog + presets
│   │   ├── marketRates.ts     # Editable default INR unit rates
│   │   └── wikiTree.json      # Bilingual 3-depth nested knowledge base
│   ├── i18n/
│   │   ├── en.ts
│   │   └── hi.ts
│   ├── engine/
│   │   ├── solarMath.ts       # Pure unit-tested load, panel, inverter, battery math
│   │   ├── diagramRules.ts    # Pure wire length, footprint, airflow/heat rule engine
│   │   └── quoteAudit.ts      # BOM totalizer + anti-scam flag evaluator
│   ├── store/
│   │   └── useAppStore.ts     # Persistent state + cross-tab sync actions
│   └── components/
│       ├── layout/            # Header, BottomNav, Theme/Lang toggles, AboutModal
│       ├── ui/                # PhotoCard (01.jpg grammar), Stepper, PillBadge, CollapsibleDepth
│       ├── calculator/        # CalculatorTab, PresetStrip, ResultSummaryBanner
│       ├── diagram/           # LayoutTab, SolarHouseSVG, DiagramControls, RiskBanner
│       ├── quote/             # QuoteCheckerTab, BomTable, AuditVerdictCard
│       └── wiki/              # WikiTab, WikiSearchBar, WikiArticleDrawer

```

---

## 6. Phased Implementation Plan (5 Build Slices)

Execute strictly one phase at a time. Verify TypeScript compilation (`npm run build`) and visual responsiveness (`375px` mobile + `1280px` desktop) before advancing.

* **Phase 1 — Foundation, Theme & Card Grammar:**
* Scaffold Vite + React + TypeScript + Tailwind + `vite-plugin-pwa`.
* Implement CSS variables for Pastel Light & Dim Gothic Dark themes, `EN / HI` i18n provider, 4-tab responsive navigation shell, and the reusable `PhotoCard` component with SVG fallbacks for missing WebP assets.
* *Exit Check:* Clean shell switches languages and themes instantaneously with zero layout shift.


* **Phase 2 — Pure Math Engines & Tab 1 (Visual Load Calculator):**
* Build `solarMath.ts`, `appliances.ts`, presets, steppers, Day/Night chips, and plain-language summary card + WhatsApp text formatter.
* *Exit Check:* Tapping any preset produces sane panel/battery/inverter numbers and copies clean EN/HI text.


* **Phase 3 — Tab 2 (2D House-and-Airflow SVG Animator):**
* Implement `diagramRules.ts` and `SolarHouseSVG.tsx` adhering strictly to the 7-layer `<g>` stack, `800×500` viewBox coordinates, CSS `dashFlow` DC/AC animations, roof-vs-ground panel scaling, and airflow/heat alerts.
* *Exit Check:* Switching topology (`Off-Grid / On-Grid / Hybrid`), time of day, panel placement, and battery location smoothly updates wire directions, airflow/heat visuals, and wire-length badges without overlapping text.


* **Phase 4 — Tab 3 (Quote Checker & BOM Auditor):**
* Build `quoteAudit.ts`, editable BOM rows synced from Tabs 1 & 2, vendor quote comparison inputs, oversize/inflation red-flag cards, and JSON export/import.
* *Exit Check:* Entering an inflated 5kW vendor quote against a 1.5kW load reliably triggers both oversize and price-gap warnings.


* **Phase 5 — Tab 4 (Nested Wiki), PWA Polish & Offline Verification:**
* Populate `wikiTree.json` with 5 complete chapters (all 3 depths in both English & Hindi, including Hinglish search tags and deep-links to Tab 2 presets).
* Configure Workbox precaching, test full offline reload in DevTools, verify `prefers-reduced-motion`, and run final build check.



---