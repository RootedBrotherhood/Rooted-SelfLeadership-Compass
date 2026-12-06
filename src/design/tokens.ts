// Rooted Compass · Design Tokens · grün-goldener Stil (Stand 6.12.2026)
// Erzeugt aus tools/build_tokens.py, gleiche Werte wie tokens.css.

export const brand = {
  "forest": "#1E2C21",
  "gold": "#C3A86A",
  "goldLight": "#E4CF9F",
  "cream": "#F3EDE0"
} as const;

/** Dunkel = Standard (Waldgrün). */
export const colorsDark = {
  "bg": "#1E2C21",
  "bg-deep": "#18241B",
  "bg-lift": "#283F2F",
  "surface": "#243528",
  "surface-inset": "#2C3C2F",
  "surface-input": "#2F3B30",
  "surface-selected": "#3D4733",
  "text": "#F3EDE0",
  "text-2": "#CAC8BB",
  "text-3": "#ADAEA1",
  "accent": "#C3A86A",
  "accent-light": "#E4CF9F",
  "on-accent": "#1E2C21",
  "border-hair": "#39473A",
  "border": "#4E5742",
  "border-strong": "#75765A",
  "border-control": "#808579",
  "success": "#9CC79A",
  "warning": "#E3BA6E",
  "error": "#F2A18C",
  "info": "#8FB7C2",
  "success-bg": "#354938",
  "warning-bg": "#3F4832",
  "error-bg": "#414436",
  "info-bg": "#33473E"
} as const;

/** Hell: Vorschlag, nicht mit Lasse abgestimmt. */
export const colorsLight = {
  "bg": "#F3EDE0",
  "bg-deep": "#E9E1D0",
  "bg-lift": "#F8F4EA",
  "surface": "#FBF8F0",
  "surface-inset": "#F3EDE0",
  "surface-input": "#FFFFFF",
  "surface-selected": "#E9DDBF",
  "text": "#1E2C21",
  "text-2": "#3A4A3D",
  "text-3": "#4F5E52",
  "accent": "#7A6430",
  "accent-light": "#5E4C20",
  "on-accent": "#1E2C21",
  "border-hair": "#E2DAC8",
  "border": "#D3C9B1",
  "border-strong": "#B7A97F",
  "border-control": "#7C8A7E",
  "success": "#2F6B3A",
  "warning": "#7A5410",
  "error": "#9B3A22",
  "info": "#2B5C6B"
} as const;

export const fonts = {
  "serif": "'Cormorant Garamond', 'Cormorant', Georgia, 'Times New Roman', serif",
  "display": "'Cinzel', 'Cormorant Garamond', Georgia, serif",
  "ui": "'Inter', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"
} as const;

/** size/lineHeight in px */
export const type = {
  "display": {
    "family": "serif",
    "size": 44,
    "lineHeight": 44,
    "weight": 500,
    "tracking": "0",
    "note": "Seitentitel (Heute, Kompass …). 40 auf Geräten < 360 px"
  },
  "title-lg": {
    "family": "serif",
    "size": 32,
    "lineHeight": 36,
    "weight": 500,
    "tracking": "0",
    "note": "Große Karten-/Reset-Überschrift"
  },
  "title": {
    "family": "serif",
    "size": 24,
    "lineHeight": 28,
    "weight": 500,
    "tracking": "0",
    "note": "Fragen in Karten (\"What is my single most realistic step today?\")"
  },
  "title-sm": {
    "family": "serif",
    "size": 20,
    "lineHeight": 24,
    "weight": 500,
    "tracking": "0",
    "note": "Abschnitts-Titel in Listen"
  },
  "body-lg": {
    "family": "ui",
    "size": 18,
    "lineHeight": 26,
    "weight": 400,
    "tracking": "0",
    "note": "Einleitungstext, Reset-Beschreibung"
  },
  "body": {
    "family": "ui",
    "size": 16,
    "lineHeight": 24,
    "weight": 400,
    "tracking": "0",
    "note": "Fließtext, Eingaben (16 verhindert iOS-Zoom)"
  },
  "label": {
    "family": "ui",
    "size": 16,
    "lineHeight": 22,
    "weight": 500,
    "tracking": "0",
    "note": "Listen-/Kartentitel, Button-Text"
  },
  "meta": {
    "family": "ui",
    "size": 14,
    "lineHeight": 20,
    "weight": 400,
    "tracking": "0",
    "note": "Meta-Zeilen, Hilfetexte"
  },
  "caption": {
    "family": "ui",
    "size": 13,
    "lineHeight": 18,
    "weight": 500,
    "tracking": "0",
    "note": "Tab-Label, kleinste erlaubte Größe (Vorgabe UI-Remake-Plan: mind. 13 px)"
  },
  "overline": {
    "family": "display",
    "size": 13,
    "lineHeight": 18,
    "weight": 500,
    "tracking": "0.14em",
    "note": "Cinzel, Versalien, nur als Seiten-Overline (eine pro Seite, kurz). Nicht für Karten oder Buttons"
  }
} as const;

export const space = {
  "0": 0,
  "1": 4,
  "2": 8,
  "3": 12,
  "4": 16,
  "5": 20,
  "6": 24,
  "8": 32,
  "10": 40,
  "12": 48,
  "16": 64,
  "20": 80,
  "24": 96
} as const;
export const radius = {
  "xs": 4,
  "sm": 8,
  "md": 12,
  "lg": 14,
  "xl": 20,
  "2xl": 28,
  "pill": 999
} as const;
export const shadow = {
  "none": "none",
  "sheet": "0 12px 32px rgba(0, 0, 0, 0.35)",
  "card-image": "0 1px 0 rgba(243, 237, 224, 0.04) inset",
  "hotspot-ring": "0 0 0 5px rgba(228, 207, 159, 0.22), 0 0 0 11px rgba(228, 207, 159, 0.08)"
} as const;
export const layout = {
  "tab-height": 52,
  "tabbar-pad-top": 10,
  "content-max": 480,
  "page-gutter": 16,
  "header-top": 56,
  "touch-min": 44
} as const;

/** Motion: Dauern in ms. Nur transform/opacity/color animieren. */
export const motion = {
  duration: {
  "instant": 100,
  "fast": 140,
  "base": 180,
  "overlay": 220,
  "enter": 400,
  "slow": 500,
  "rive-growth": 1600
},
  easing: {
  "standard": "cubic-bezier(0.22, 1, 0.36, 1)",
  "linear": "linear"
},
} as const;

/** Rive-Schnittstelle (Artboard Lebensbaum, State Machine Tree, View Model Tree). */
export const riveTree = {
  src: '/assets/lebensbaum.riv',
  artboard: 'Lebensbaum',
  stateMachine: 'Tree',
  viewModel: 'Tree',
  properties: { growth: 'number 0-100', wind: 'boolean', rootsActive: 'boolean', crownActive: 'boolean' },
} as const;

export type CompassStyle = 'living-tree' | 'brass-compass' | 'tree-ring';
export const compassStyles: Record<CompassStyle, { labelEn: string; labelDe: string; asset: string }> = {
  'living-tree':   { labelEn: 'Living Tree', labelDe: 'Lebendiger Baum', asset: 'compass-style-living-tree' },
  'brass-compass': { labelEn: 'Brass Compass', labelDe: 'Messing-Kompass', asset: 'compass-style-brass-compass' },
  'tree-ring':     { labelEn: 'Tree in the Compass Ring', labelDe: 'Baum im Kompassring', asset: 'compass-style-tree-ring' },
};

/**
 * Tailwind (v3) theme.extend. Werte zeigen auf die CSS-Variablen aus tokens.css,
 * damit Dunkel/Hell per [data-theme] wechselt. Bei Tailwind v4 stattdessen
 * in der CSS-Datei: @theme { --color-bg: var(--color-bg); ... } bzw. die Variablen direkt nutzen.
 * Prüfe vor dem Einbau die tailwind.config der App (package.json / Version); nichts annehmen.
 */
export const tailwindThemeExtend = {
  colors: {
    bg: 'var(--color-bg)', 'bg-deep': 'var(--color-bg-deep)', 'bg-lift': 'var(--color-bg-lift)',
    surface: 'var(--color-surface)', 'surface-inset': 'var(--color-surface-inset)', 'surface-input': 'var(--color-surface-input)', 'surface-selected': 'var(--color-surface-selected)',
    ink: 'var(--color-text)', 'ink-2': 'var(--color-text-2)', 'ink-3': 'var(--color-text-3)',
    gold: 'var(--color-accent)', 'gold-light': 'var(--color-accent-light)', 'on-gold': 'var(--color-on-accent)',
    hair: 'var(--color-border-hair)', line: 'var(--color-border)', 'line-strong': 'var(--color-border-strong)', control: 'var(--color-border-control)',
    success: 'var(--color-success)', warning: 'var(--color-warning)', error: 'var(--color-error)', info: 'var(--color-info)',
  },
  fontFamily: { serif: ['var(--font-serif)'], display: ['var(--font-display)'], sans: ['var(--font-ui)'] },
  borderRadius: { xs: '4px', sm: '8px', md: '12px', lg: '14px', xl: '20px', '2xl': '28px' },
  transitionTimingFunction: { rooted: 'cubic-bezier(0.22, 1, 0.36, 1)' },
  transitionDuration: { instant: '100ms', fast: '140ms', base: '180ms', overlay: '220ms', enter: '400ms', slow: '500ms' },
  boxShadow: { sheet: 'var(--shadow-sheet)' },
  minHeight: { touch: '44px' }, minWidth: { touch: '44px' },
};
