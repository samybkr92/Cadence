'use client';

import { useEffect, useState } from 'react';

export type Shape = 'sharp' | 'soft' | 'round' | 'pill';
export type CardStyle = 'tinted' | 'solid' | 'outline' | 'glass' | 'minimal';
export type BorderStyle = 'none' | 'subtle' | 'crisp' | 'accent';
export type Background =
  | 'black'
  | 'graphite'
  | 'charcoal'
  | 'midnight'
  | 'navy'
  | 'forest'
  | 'plum'
  | 'espresso'
  | 'slate'
  | 'carbon'
  | 'custom';
export type TextSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';
export type FontChoice = 'inter' | 'jakarta' | 'grotesk' | 'display' | 'mono';
export type HeadingFontChoice = 'same' | 'display' | 'grotesk' | 'mono';
export type Pattern = 'none' | 'dots' | 'grid' | 'finegrid' | 'lines' | 'glow' | 'aurora' | 'vignette';
export type IconStyle = 'color' | 'mono' | 'accent' | 'outline';
export type CellShape = 'square' | 'rounded' | 'circle' | 'pill';
export type CellGap = 'tight' | 'normal' | 'wide';
export type SidebarStyle = 'solid' | 'tinted' | 'transparent' | 'floating';
export type SidebarWidth = 'narrow' | 'default' | 'wide';
export type ContentWidth = 'compact' | 'default' | 'wide' | 'full';
export type Density = 'compact' | 'comfortable' | 'spacious';
export type LineHeight = 'tight' | 'normal' | 'relaxed';
export type MotionLevel = 'full' | 'subtle' | 'reduced';
export type GlowLevel = 'off' | 'soft' | 'vivid';
export type ScrollbarStyle = 'thin' | 'minimal' | 'hidden';
export type TimeFormat = '24h' | '12h';
export type WeekStart = 'monday' | 'sunday' | 'saturday';
export type DateFormat = 'dmy' | 'mdy' | 'ymd' | 'pretty';

export interface Appearance {
  // Colors & surfaces
  presetId: string;
  accent: string;
  secondaryAccent: string;
  background: Background;
  customBg: string;
  cardStyle: CardStyle;
  borderStyle: BorderStyle;
  tintIntensity: number; // 0..100
  surfaceOpacity: number; // 0..100
  glowIntensity: GlowLevel;
  // Shape
  shape: Shape;
  cardRadius: number; // 0..36 px
  innerRadius: number; // 0..24 px
  // Sidebar
  sidebarStyle: SidebarStyle;
  sidebarWidth: SidebarWidth;
  iconStyle: IconStyle;
  showNavGroupTitles: boolean;
  compactNav: boolean;
  // Typography & layout
  font: FontChoice;
  headingFont: HeadingFontChoice;
  textSize: TextSize;
  fontScale: number; // 85..120 (%)
  lineHeight: LineHeight;
  contentWidth: ContentWidth;
  density: Density;
  uppercaseLabels: boolean;
  tabularNums: boolean;
  // Background effects & motion
  pattern: Pattern;
  patternOpacity: number; // 0..100
  motion: MotionLevel;
  hoverLift: boolean;
  scrollbarStyle: ScrollbarStyle;
  cellShape: CellShape;
  cellGap: CellGap;
  // Preferences & workflow
  defaultRoute: string;
  timeFormat: TimeFormat;
  weekStart: WeekStart;
  dateFormat: DateFormat;
  focusMinutes: number;
  breakMinutes: number;
  focusSound: boolean;
  confirmDelete: boolean;
  showClockSeconds: boolean;
}

export const ACCENTS = [
  '#60a5fa',
  '#38bdf8',
  '#2dd4bf',
  '#34d399',
  '#4ade80',
  '#a3e635',
  '#facc15',
  '#fbbf24',
  '#fb923c',
  '#fb7185',
  '#f472b6',
  '#e879f9',
  '#c084fc',
  '#a78bfa',
  '#818cf8',
  '#e4e4e7',
];

export const BACKGROUNDS: Record<Exclude<Background, 'custom'>, { label: string; value: string; sidebar: string }> = {
  black: { label: 'OLED Black', value: '#000000', sidebar: '#050506' },
  carbon: { label: 'Carbon', value: '#09090b', sidebar: '#0c0c0f' },
  graphite: { label: 'Graphite', value: '#0e0f12', sidebar: '#121317' },
  charcoal: { label: 'Charcoal', value: '#131418', sidebar: '#0f1014' },
  slate: { label: 'Slate', value: '#0b1120', sidebar: '#080d1a' },
  midnight: { label: 'Midnight', value: '#070b16', sidebar: '#050811' },
  navy: { label: 'Deep Navy', value: '#050a18', sidebar: '#040812' },
  forest: { label: 'Forest', value: '#06100c', sidebar: '#050c09' },
  plum: { label: 'Plum', value: '#0f0812', sidebar: '#0b060e' },
  espresso: { label: 'Espresso', value: '#120d0a', sidebar: '#0d0907' },
};

export const SHAPES: Record<Shape, { label: string; card: number; inner: number }> = {
  sharp: { label: 'Sharp', card: 8, inner: 6 },
  soft: { label: 'Soft', card: 18, inner: 12 },
  round: { label: 'Round', card: 26, inner: 16 },
  pill: { label: 'Pill', card: 34, inner: 20 },
};

export const TEXT_SCALES: Record<TextSize, { label: string; px: string }> = {
  xs: { label: 'XS', px: '15px' },
  sm: { label: 'Small', px: '16px' },
  md: { label: 'Default', px: '17px' },
  lg: { label: 'Large', px: '18px' },
  xl: { label: 'XL', px: '19.5px' },
};

export interface ThemePreset {
  id: string;
  name: string;
  subtitle: string;
  swatches: [string, string, string];
  patch: Partial<Appearance>;
}

export const THEME_PRESETS: ThemePreset[] = [
  {
    id: 'oled',
    name: 'OLED Black',
    subtitle: 'Pure contrast, crisp blue',
    swatches: ['#000000', '#60a5fa', '#a78bfa'],
    patch: { background: 'black', accent: '#60a5fa', secondaryAccent: '#a78bfa', cardStyle: 'tinted', borderStyle: 'subtle', pattern: 'none', shape: 'round', cardRadius: 26, innerRadius: 16, font: 'inter' },
  },
  {
    id: 'tokyo',
    name: 'Tokyo Night',
    subtitle: 'Midnight blue & lavender',
    swatches: ['#070b16', '#818cf8', '#2dd4bf'],
    patch: { background: 'midnight', accent: '#818cf8', secondaryAccent: '#2dd4bf', cardStyle: 'glass', borderStyle: 'subtle', pattern: 'glow', patternOpacity: 60, shape: 'soft', cardRadius: 18, innerRadius: 12, font: 'jakarta' },
  },
  {
    id: 'emerald',
    name: 'Forest Emerald',
    subtitle: 'Calm deep green',
    swatches: ['#06100c', '#34d399', '#a3e635'],
    patch: { background: 'forest', accent: '#34d399', secondaryAccent: '#a3e635', cardStyle: 'tinted', borderStyle: 'subtle', pattern: 'dots', patternOpacity: 40, shape: 'round', cardRadius: 24, innerRadius: 14, font: 'inter' },
  },
  {
    id: 'nord',
    name: 'Nord Frost',
    subtitle: 'Muted slate & sky',
    swatches: ['#0b1120', '#38bdf8', '#94a3b8'],
    patch: { background: 'slate', accent: '#38bdf8', secondaryAccent: '#94a3b8', cardStyle: 'solid', borderStyle: 'crisp', pattern: 'finegrid', patternOpacity: 35, shape: 'soft', cardRadius: 16, innerRadius: 10, font: 'grotesk' },
  },
  {
    id: 'rose-noir',
    name: 'Rose Noir',
    subtitle: 'Dark plum & rose glow',
    swatches: ['#0f0812', '#fb7185', '#f472b6'],
    patch: { background: 'plum', accent: '#fb7185', secondaryAccent: '#f472b6', cardStyle: 'tinted', borderStyle: 'accent', pattern: 'aurora', patternOpacity: 50, shape: 'pill', cardRadius: 30, innerRadius: 18, font: 'jakarta' },
  },
  {
    id: 'espresso',
    name: 'Warm Espresso',
    subtitle: 'Cozy amber & brown',
    swatches: ['#120d0a', '#fbbf24', '#fb923c'],
    patch: { background: 'espresso', accent: '#fbbf24', secondaryAccent: '#fb923c', cardStyle: 'tinted', borderStyle: 'subtle', pattern: 'none', shape: 'round', cardRadius: 24, innerRadius: 14, font: 'inter' },
  },
  {
    id: 'linear',
    name: 'Graphite Pro',
    subtitle: 'Ultra-sharp studio grey',
    swatches: ['#0e0f12', '#e4e4e7', '#60a5fa'],
    patch: { background: 'graphite', accent: '#e4e4e7', secondaryAccent: '#60a5fa', cardStyle: 'outline', borderStyle: 'crisp', pattern: 'grid', patternOpacity: 25, shape: 'sharp', cardRadius: 10, innerRadius: 7, iconStyle: 'mono', font: 'inter' },
  },
  {
    id: 'cyber',
    name: 'Neon Pulse',
    subtitle: 'Electric violet & cyan',
    swatches: ['#050a18', '#e879f9', '#2dd4bf'],
    patch: { background: 'navy', accent: '#e879f9', secondaryAccent: '#2dd4bf', cardStyle: 'glass', borderStyle: 'accent', glowIntensity: 'vivid', pattern: 'aurora', patternOpacity: 70, shape: 'soft', cardRadius: 18, innerRadius: 12, font: 'grotesk' },
  },
  {
    id: 'terminal',
    name: 'Mono Terminal',
    subtitle: 'Developer monospace',
    swatches: ['#09090b', '#4ade80', '#2dd4bf'],
    patch: { background: 'carbon', accent: '#4ade80', secondaryAccent: '#2dd4bf', cardStyle: 'outline', borderStyle: 'crisp', pattern: 'lines', patternOpacity: 30, shape: 'sharp', cardRadius: 6, innerRadius: 4, iconStyle: 'accent', font: 'mono', headingFont: 'mono' },
  },
  {
    id: 'sunset',
    name: 'Sunset Ember',
    subtitle: 'Vibrant orange & pink',
    swatches: ['#120d0a', '#fb923c', '#f472b6'],
    patch: { background: 'espresso', accent: '#fb923c', secondaryAccent: '#f472b6', cardStyle: 'tinted', borderStyle: 'subtle', glowIntensity: 'soft', pattern: 'glow', patternOpacity: 55, shape: 'round', cardRadius: 26, innerRadius: 16, font: 'jakarta' },
  },
  {
    id: 'minimal',
    name: 'Ultra Minimal',
    subtitle: 'Distraction-free calm',
    swatches: ['#09090b', '#e4e4e7', '#a1a1aa'],
    patch: { background: 'carbon', accent: '#e4e4e7', secondaryAccent: '#a1a1aa', cardStyle: 'minimal', borderStyle: 'none', pattern: 'none', glowIntensity: 'off', hoverLift: false, iconStyle: 'mono', shape: 'soft', cardRadius: 16, innerRadius: 10, font: 'inter' },
  },
  {
    id: 'ocean',
    name: 'Ocean Deep',
    subtitle: 'Teal depth & clarity',
    swatches: ['#050a18', '#2dd4bf', '#38bdf8'],
    patch: { background: 'navy', accent: '#2dd4bf', secondaryAccent: '#38bdf8', cardStyle: 'glass', borderStyle: 'subtle', pattern: 'dots', patternOpacity: 35, shape: 'round', cardRadius: 22, innerRadius: 14, font: 'grotesk' },
  },
];

export const DEFAULT_APPEARANCE: Appearance = {
  presetId: 'oled',
  accent: '#60a5fa',
  secondaryAccent: '#a78bfa',
  background: 'black',
  customBg: '#08080b',
  cardStyle: 'tinted',
  borderStyle: 'subtle',
  tintIntensity: 60,
  surfaceOpacity: 65,
  glowIntensity: 'soft',
  shape: 'round',
  cardRadius: 28,
  innerRadius: 16,
  sidebarStyle: 'solid',
  sidebarWidth: 'default',
  iconStyle: 'color',
  showNavGroupTitles: true,
  compactNav: false,
  font: 'inter',
  headingFont: 'same',
  textSize: 'md',
  fontScale: 100,
  lineHeight: 'normal',
  contentWidth: 'default',
  density: 'comfortable',
  uppercaseLabels: false,
  tabularNums: true,
  pattern: 'none',
  patternOpacity: 50,
  motion: 'full',
  hoverLift: true,
  scrollbarStyle: 'thin',
  cellShape: 'rounded',
  cellGap: 'normal',
  defaultRoute: '/app',
  timeFormat: '24h',
  weekStart: 'monday',
  dateFormat: 'pretty',
  focusMinutes: 25,
  breakMinutes: 5,
  focusSound: true,
  confirmDelete: false,
  showClockSeconds: true,
};

const KEY = 'cadence_appearance';
export const APPEARANCE_EVENT = 'cadence:appearance-change';

export function readAppearance(): Appearance {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return { ...DEFAULT_APPEARANCE, ...JSON.parse(raw) };
  } catch {}
  return DEFAULT_APPEARANCE;
}

const FONT_BASE_PX: Record<TextSize, number> = { xs: 15, sm: 16, md: 17, lg: 18, xl: 19.5 };
const SIDEBAR_PX: Record<SidebarWidth, string> = { narrow: '244px', default: '288px', wide: '324px' };
const CONTENT_MAX: Record<ContentWidth, string> = { compact: '1024px', default: '1280px', wide: '1536px', full: '100%' };
const CELL_R: Record<CellShape, string> = { square: '2px', rounded: '7px', circle: '9999px', pill: '10px' };
const CELL_GAP: Record<CellGap, string> = { tight: '3px', normal: '6px', wide: '10px' };

export function applyAppearance(a: Appearance) {
  const root = document.documentElement;
  const bgInfo = a.background === 'custom' ? { value: a.customBg || '#08080b', sidebar: a.customBg || '#050507' } : BACKGROUNDS[a.background] || BACKGROUNDS.black;
  const scaledPx = Math.round(((FONT_BASE_PX[a.textSize] || 17) * Math.max(85, Math.min(120, a.fontScale || 100))) / 100 * 10) / 10;

  root.style.setProperty('--accent', a.accent);
  root.style.setProperty('--accent-2', a.secondaryAccent || a.accent);
  root.style.setProperty('--ws-bg', bgInfo.value);
  root.style.setProperty('--sb-bg', bgInfo.sidebar);
  root.style.setProperty('--r-card', `${a.cardRadius ?? SHAPES[a.shape].card}px`);
  root.style.setProperty('--r-inner', `${a.innerRadius ?? SHAPES[a.shape].inner}px`);
  root.style.setProperty('--tint-alpha', `${Math.max(0, Math.min(100, a.tintIntensity ?? 60)) / 100}`);
  root.style.setProperty('--surface-alpha', `${Math.max(0, Math.min(100, a.surfaceOpacity ?? 65)) / 100}`);
  root.style.setProperty('--pattern-alpha', `${Math.max(0, Math.min(100, a.patternOpacity ?? 50)) / 100}`);
  root.style.setProperty('--sb-w', SIDEBAR_PX[a.sidebarWidth] || '288px');
  root.style.setProperty('--content-max', CONTENT_MAX[a.contentWidth] || '1280px');
  root.style.setProperty('--cell-r', CELL_R[a.cellShape] || '7px');
  root.style.setProperty('--cell-gap', CELL_GAP[a.cellGap] || '6px');
  root.style.fontSize = `${scaledPx}px`;

  root.dataset.cardStyle = a.cardStyle;
  root.dataset.borderStyle = a.borderStyle;
  root.dataset.glow = a.glowIntensity;
  root.dataset.sidebarStyle = a.sidebarStyle;
  root.dataset.font = a.font;
  root.dataset.headingFont = a.headingFont;
  root.dataset.lineHeight = a.lineHeight;
  root.dataset.density = a.density;
  root.dataset.pattern = a.pattern;
  root.dataset.icons = a.iconStyle;
  root.dataset.motion = a.motion;
  root.dataset.hoverLift = a.hoverLift ? 'on' : 'off';
  root.dataset.scrollbar = a.scrollbarStyle;
  root.dataset.uppercase = a.uppercaseLabels ? 'on' : 'off';
  root.dataset.tabular = a.tabularNums ? 'on' : 'off';
  root.dataset.compactNav = a.compactNav ? 'on' : 'off';
  root.dataset.navGroups = a.showNavGroupTitles ? 'on' : 'off';
}

export function saveAppearance(a: Appearance) {
  try {
    localStorage.setItem(KEY, JSON.stringify(a));
  } catch {}
  applyAppearance(a);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(APPEARANCE_EVENT));
  }
}

export function useAppearance() {
  const [appearance, setAppearance] = useState<Appearance>(DEFAULT_APPEARANCE);
  useEffect(() => {
    const load = () => {
      const a = readAppearance();
      setAppearance(a);
      applyAppearance(a);
    };
    load();
    window.addEventListener(APPEARANCE_EVENT, load);
    return () => window.removeEventListener(APPEARANCE_EVENT, load);
  }, []);
  const update = (patch: Partial<Appearance>) => saveAppearance({ ...readAppearance(), ...patch });
  const applyPreset = (preset: ThemePreset) =>
    saveAppearance({ ...readAppearance(), ...preset.patch, presetId: preset.id });
  return {
    appearance,
    update,
    applyPreset,
    reset: () => saveAppearance(DEFAULT_APPEARANCE),
  };
}
