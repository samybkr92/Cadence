'use client';

import { useEffect, useState } from 'react';
import { parseLocalDate } from '@/lib/dates';

export type ColorMode = 'dark' | 'dim' | 'light';
export type Shape = 'sharp' | 'soft' | 'round' | 'pill';
export type CardStyle = 'tinted' | 'solid' | 'outline' | 'glass' | 'minimal' | 'elevated' | 'neon';
export type BorderStyle = 'none' | 'subtle' | 'crisp' | 'accent' | 'glow';
export type ShadowDepth = 'none' | 'soft' | 'deep';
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
  | 'paper'
  | 'cream'
  | 'custom';
export type TextSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';
export type FontChoice = 'inter' | 'jakarta' | 'grotesk' | 'display' | 'mono';
export type HeadingFontChoice = 'same' | 'display' | 'grotesk' | 'mono';
export type HeadingWeight = 'medium' | 'semibold' | 'bold' | 'extrabold';
export type LetterSpacing = 'tight' | 'normal' | 'wide';
export type HeaderScale = 'compact' | 'default' | 'large';
export type Pattern =
  | 'none'
  | 'dots'
  | 'grid'
  | 'finegrid'
  | 'lines'
  | 'cross'
  | 'mesh'
  | 'stars'
  | 'noise'
  | 'glow'
  | 'aurora'
  | 'vignette';
export type IconStyle = 'color' | 'mono' | 'accent' | 'outline';
export type CellShape = 'square' | 'rounded' | 'circle' | 'pill';
export type CellGap = 'tight' | 'normal' | 'wide';
export type SidebarStyle = 'solid' | 'tinted' | 'transparent' | 'floating';
export type SidebarWidth = 'narrow' | 'default' | 'wide';
export type SidebarPosition = 'left' | 'right';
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
  // Mode & Colors
  presetId: string;
  colorMode: ColorMode;
  accent: string;
  secondaryAccent: string;
  accentButtons: boolean;
  background: Background;
  customBg: string;
  // Surfaces & Cards
  cardStyle: CardStyle;
  borderStyle: BorderStyle;
  tintIntensity: number; // 0..100
  surfaceOpacity: number; // 10..100
  backdropBlur: number; // 0..24 px
  shadowDepth: ShadowDepth;
  glowIntensity: GlowLevel;
  // Shape
  shape: Shape;
  buttonShape: Shape;
  cardRadius: number; // 0..36 px
  innerRadius: number; // 0..24 px
  // Sidebar & Shell
  sidebarStyle: SidebarStyle;
  sidebarWidth: SidebarWidth;
  sidebarPosition: SidebarPosition;
  iconStyle: IconStyle;
  showNavGroupTitles: boolean;
  compactNav: boolean;
  showBrandLogo: boolean;
  showSyncStatus: boolean;
  showPageCovers: boolean;
  showBlockEditor: boolean;
  headerScale: HeaderScale;
  // Typography & layout
  font: FontChoice;
  headingFont: HeadingFontChoice;
  headingWeight: HeadingWeight;
  letterSpacing: LetterSpacing;
  textSize: TextSize;
  fontScale: number; // 85..120 (%)
  lineHeight: LineHeight;
  contentWidth: ContentWidth;
  density: Density;
  uppercaseLabels: boolean;
  tabularNums: boolean;
  // Background effects, wallpaper & motion
  pattern: Pattern;
  patternOpacity: number; // 10..100
  wallpaperUrl: string;
  wallpaperDim: number; // 20..95
  grayscale: boolean;
  motion: MotionLevel;
  hoverLift: boolean;
  scrollbarStyle: ScrollbarStyle;
  cellShape: CellShape;
  cellGap: CellGap;
  // Power user
  customCss: string;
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
  '#f43f5e',
  '#06b6d4',
  '#10b981',
  '#e4e4e7',
];

export const BACKGROUNDS: Record<Exclude<Background, 'custom'>, { label: string; value: string; sidebar: string; isLight?: boolean }> = {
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
  paper: { label: 'Light Paper', value: '#f5f6f8', sidebar: '#eceef2', isLight: true },
  cream: { label: 'Soft Cream', value: '#faf6ef', sidebar: '#f2ece1', isLight: true },
};

export const SHAPES: Record<Shape, { label: string; card: number; inner: number; btn: string }> = {
  sharp: { label: 'Sharp', card: 6, inner: 4, btn: '6px' },
  soft: { label: 'Soft', card: 16, inner: 10, btn: '12px' },
  round: { label: 'Round', card: 26, inner: 16, btn: '18px' },
  pill: { label: 'Pill', card: 34, inner: 20, btn: '9999px' },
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
    patch: { colorMode: 'dark', background: 'black', accent: '#60a5fa', secondaryAccent: '#a78bfa', cardStyle: 'tinted', borderStyle: 'subtle', pattern: 'none', shape: 'round', cardRadius: 26, innerRadius: 16, font: 'inter', glowIntensity: 'soft', shadowDepth: 'none' },
  },
  {
    id: 'tokyo',
    name: 'Tokyo Night',
    subtitle: 'Midnight blue & lavender',
    swatches: ['#070b16', '#818cf8', '#2dd4bf'],
    patch: { colorMode: 'dark', background: 'midnight', accent: '#818cf8', secondaryAccent: '#2dd4bf', cardStyle: 'glass', borderStyle: 'subtle', pattern: 'glow', patternOpacity: 60, shape: 'soft', cardRadius: 18, innerRadius: 12, font: 'jakarta', backdropBlur: 18 },
  },
  {
    id: 'catppuccin',
    name: 'Catppuccin Mocha',
    subtitle: 'Velvet mauve & peach',
    swatches: ['#131418', '#c084fc', '#fb923c'],
    patch: { colorMode: 'dim', background: 'charcoal', accent: '#c084fc', secondaryAccent: '#fb923c', cardStyle: 'elevated', borderStyle: 'subtle', pattern: 'mesh', patternOpacity: 45, shape: 'round', cardRadius: 22, innerRadius: 14, font: 'jakarta', shadowDepth: 'soft' },
  },
  {
    id: 'dracula',
    name: 'Dracula',
    subtitle: 'Vampire plum & electric pink',
    swatches: ['#0f0812', '#f472b6', '#a78bfa'],
    patch: { colorMode: 'dark', background: 'plum', accent: '#f472b6', secondaryAccent: '#a78bfa', cardStyle: 'neon', borderStyle: 'glow', pattern: 'stars', patternOpacity: 50, shape: 'soft', cardRadius: 18, innerRadius: 12, font: 'grotesk', glowIntensity: 'vivid' },
  },
  {
    id: 'emerald',
    name: 'Forest Emerald',
    subtitle: 'Calm deep green',
    swatches: ['#06100c', '#34d399', '#a3e635'],
    patch: { colorMode: 'dark', background: 'forest', accent: '#34d399', secondaryAccent: '#a3e635', cardStyle: 'tinted', borderStyle: 'subtle', pattern: 'dots', patternOpacity: 40, shape: 'round', cardRadius: 24, innerRadius: 14, font: 'inter' },
  },
  {
    id: 'nord',
    name: 'Nord Frost',
    subtitle: 'Muted slate & sky',
    swatches: ['#0b1120', '#38bdf8', '#94a3b8'],
    patch: { colorMode: 'dim', background: 'slate', accent: '#38bdf8', secondaryAccent: '#94a3b8', cardStyle: 'solid', borderStyle: 'crisp', pattern: 'finegrid', patternOpacity: 35, shape: 'soft', cardRadius: 16, innerRadius: 10, font: 'grotesk' },
  },
  {
    id: 'rose-noir',
    name: 'Rose Noir',
    subtitle: 'Dark plum & rose glow',
    swatches: ['#0f0812', '#fb7185', '#f472b6'],
    patch: { colorMode: 'dark', background: 'plum', accent: '#fb7185', secondaryAccent: '#f472b6', cardStyle: 'tinted', borderStyle: 'accent', pattern: 'aurora', patternOpacity: 50, shape: 'pill', cardRadius: 30, innerRadius: 18, font: 'jakarta' },
  },
  {
    id: 'espresso',
    name: 'Warm Espresso',
    subtitle: 'Cozy amber & brown',
    swatches: ['#120d0a', '#fbbf24', '#fb923c'],
    patch: { colorMode: 'dark', background: 'espresso', accent: '#fbbf24', secondaryAccent: '#fb923c', cardStyle: 'tinted', borderStyle: 'subtle', pattern: 'none', shape: 'round', cardRadius: 24, innerRadius: 14, font: 'inter' },
  },
  {
    id: 'linear',
    name: 'Graphite Pro',
    subtitle: 'Ultra-sharp studio grey',
    swatches: ['#0e0f12', '#e4e4e7', '#60a5fa'],
    patch: { colorMode: 'dark', background: 'graphite', accent: '#e4e4e7', secondaryAccent: '#60a5fa', cardStyle: 'outline', borderStyle: 'crisp', pattern: 'grid', patternOpacity: 25, shape: 'sharp', cardRadius: 10, innerRadius: 7, iconStyle: 'mono', font: 'inter', buttonShape: 'soft' },
  },
  {
    id: 'cyber',
    name: 'Neon Pulse',
    subtitle: 'Electric violet & cyan',
    swatches: ['#050a18', '#e879f9', '#2dd4bf'],
    patch: { colorMode: 'dark', background: 'navy', accent: '#e879f9', secondaryAccent: '#2dd4bf', cardStyle: 'glass', borderStyle: 'accent', glowIntensity: 'vivid', pattern: 'aurora', patternOpacity: 70, shape: 'soft', cardRadius: 18, innerRadius: 12, font: 'grotesk', accentButtons: true },
  },
  {
    id: 'terminal',
    name: 'Mono Terminal',
    subtitle: 'Developer monospace',
    swatches: ['#09090b', '#4ade80', '#2dd4bf'],
    patch: { colorMode: 'dark', background: 'carbon', accent: '#4ade80', secondaryAccent: '#2dd4bf', cardStyle: 'outline', borderStyle: 'crisp', pattern: 'lines', patternOpacity: 30, shape: 'sharp', buttonShape: 'sharp', cardRadius: 6, innerRadius: 4, iconStyle: 'accent', font: 'mono', headingFont: 'mono' },
  },
  {
    id: 'sunset',
    name: 'Sunset Ember',
    subtitle: 'Vibrant orange & pink',
    swatches: ['#120d0a', '#fb923c', '#f472b6'],
    patch: { colorMode: 'dark', background: 'espresso', accent: '#fb923c', secondaryAccent: '#f472b6', cardStyle: 'tinted', borderStyle: 'subtle', glowIntensity: 'soft', pattern: 'glow', patternOpacity: 55, shape: 'round', cardRadius: 26, innerRadius: 16, font: 'jakarta', accentButtons: true },
  },
  {
    id: 'minimal',
    name: 'Ultra Minimal',
    subtitle: 'Distraction-free calm',
    swatches: ['#09090b', '#e4e4e7', '#a1a1aa'],
    patch: { colorMode: 'dark', background: 'carbon', accent: '#e4e4e7', secondaryAccent: '#a1a1aa', cardStyle: 'minimal', borderStyle: 'none', pattern: 'none', glowIntensity: 'off', hoverLift: false, iconStyle: 'mono', shape: 'soft', cardRadius: 16, innerRadius: 10, font: 'inter' },
  },
  {
    id: 'ocean',
    name: 'Ocean Deep',
    subtitle: 'Teal depth & clarity',
    swatches: ['#050a18', '#2dd4bf', '#38bdf8'],
    patch: { colorMode: 'dark', background: 'navy', accent: '#2dd4bf', secondaryAccent: '#38bdf8', cardStyle: 'glass', borderStyle: 'subtle', pattern: 'dots', patternOpacity: 35, shape: 'round', cardRadius: 22, innerRadius: 14, font: 'grotesk' },
  },
  {
    id: 'paper',
    name: 'Light Paper',
    subtitle: 'Crisp daytime studio',
    swatches: ['#f5f6f8', '#2563eb', '#0f172a'],
    patch: { colorMode: 'light', background: 'paper', accent: '#2563eb', secondaryAccent: '#7c3aed', cardStyle: 'solid', borderStyle: 'subtle', pattern: 'dots', patternOpacity: 35, shape: 'soft', cardRadius: 18, innerRadius: 12, font: 'inter', glowIntensity: 'off', shadowDepth: 'soft', accentButtons: true },
  },
  {
    id: 'cream',
    name: 'Soft Cream',
    subtitle: 'Warm editorial reading mode',
    swatches: ['#faf6ef', '#c2410c', '#78350f'],
    patch: { colorMode: 'light', background: 'cream', accent: '#ea580c', secondaryAccent: '#ca8a04', cardStyle: 'elevated', borderStyle: 'subtle', pattern: 'none', shape: 'round', cardRadius: 22, innerRadius: 14, font: 'jakarta', glowIntensity: 'off', shadowDepth: 'soft', accentButtons: true },
  },
];

export const DEFAULT_APPEARANCE: Appearance = {
  presetId: 'oled',
  colorMode: 'dark',
  accent: '#60a5fa',
  secondaryAccent: '#a78bfa',
  accentButtons: false,
  background: 'black',
  customBg: '#08080b',
  cardStyle: 'tinted',
  borderStyle: 'subtle',
  tintIntensity: 60,
  surfaceOpacity: 65,
  backdropBlur: 14,
  shadowDepth: 'none',
  glowIntensity: 'soft',
  shape: 'round',
  buttonShape: 'pill',
  cardRadius: 28,
  innerRadius: 16,
  sidebarStyle: 'solid',
  sidebarWidth: 'default',
  sidebarPosition: 'left',
  iconStyle: 'color',
  showNavGroupTitles: true,
  compactNav: false,
  showBrandLogo: true,
  showSyncStatus: true,
  showPageCovers: true,
  showBlockEditor: true,
  headerScale: 'default',
  font: 'inter',
  headingFont: 'same',
  headingWeight: 'semibold',
  letterSpacing: 'normal',
  textSize: 'md',
  fontScale: 100,
  lineHeight: 'normal',
  contentWidth: 'default',
  density: 'comfortable',
  uppercaseLabels: false,
  tabularNums: true,
  pattern: 'none',
  patternOpacity: 50,
  wallpaperUrl: '',
  wallpaperDim: 72,
  grayscale: false,
  motion: 'full',
  hoverLift: true,
  scrollbarStyle: 'thin',
  cellShape: 'rounded',
  cellGap: 'normal',
  customCss: '',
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
const SAVED_THEMES_KEY = 'cadence_saved_themes';
export const APPEARANCE_EVENT = 'cadence:appearance-change';

export interface SavedTheme {
  id: string;
  name: string;
  createdAt: string;
  appearance: Appearance;
}

export function getSavedThemes(): SavedTheme[] {
  try {
    const raw = localStorage.getItem(SAVED_THEMES_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {}
  return [];
}

export function saveCustomTheme(name: string, appearance: Appearance): SavedTheme[] {
  const existing = getSavedThemes();
  const next: SavedTheme[] = [
    {
      id: `th_${Date.now().toString(36)}`,
      name: name.trim() || 'My Theme',
      createdAt: new Date().toISOString(),
      appearance,
    },
    ...existing,
  ].slice(0, 8);
  try {
    localStorage.setItem(SAVED_THEMES_KEY, JSON.stringify(next));
  } catch {}
  return next;
}

export function deleteCustomTheme(id: string): SavedTheme[] {
  const next = getSavedThemes().filter((t) => t.id !== id);
  try {
    localStorage.setItem(SAVED_THEMES_KEY, JSON.stringify(next));
  } catch {}
  return next;
}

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
const LETTER_SPACING_MAP: Record<LetterSpacing, string> = { tight: '-0.02em', normal: '-0.005em', wide: '0.02em' };
const HEADING_WEIGHT_MAP: Record<HeadingWeight, string> = { medium: '500', semibold: '600', bold: '700', extrabold: '800' };

export function applyAppearance(a: Appearance) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  const bgInfo =
    a.background === 'custom'
      ? { value: a.customBg || '#08080b', sidebar: a.customBg || '#050507', isLight: a.colorMode === 'light' }
      : BACKGROUNDS[a.background] || BACKGROUNDS.black;
  const scaledPx = Math.round((((FONT_BASE_PX[a.textSize] || 17) * Math.max(85, Math.min(120, a.fontScale || 100))) / 100) * 10) / 10;

  root.style.setProperty('--accent', a.accent);
  root.style.setProperty('--accent-2', a.secondaryAccent || a.accent);
  root.style.setProperty('--ws-bg', bgInfo.value);
  root.style.setProperty('--sb-bg', bgInfo.sidebar);
  root.style.setProperty('--r-card', `${a.cardRadius ?? SHAPES[a.shape].card}px`);
  root.style.setProperty('--r-inner', `${a.innerRadius ?? SHAPES[a.shape].inner}px`);
  root.style.setProperty('--r-btn', SHAPES[a.buttonShape || 'pill'].btn);
  root.style.setProperty('--tint-alpha', `${Math.max(0, Math.min(100, a.tintIntensity ?? 60)) / 100}`);
  root.style.setProperty('--surface-alpha', `${Math.max(10, Math.min(100, a.surfaceOpacity ?? 65)) / 100}`);
  root.style.setProperty('--pattern-alpha', `${Math.max(0, Math.min(100, a.patternOpacity ?? 50)) / 100}`);
  root.style.setProperty('--blur-px', `${Math.max(0, Math.min(24, a.backdropBlur ?? 14))}px`);
  root.style.setProperty('--sb-w', SIDEBAR_PX[a.sidebarWidth] || '288px');
  root.style.setProperty('--content-max', CONTENT_MAX[a.contentWidth] || '1280px');
  root.style.setProperty('--cell-r', CELL_R[a.cellShape] || '7px');
  root.style.setProperty('--cell-gap', CELL_GAP[a.cellGap] || '6px');
  root.style.setProperty('--ws-tracking', LETTER_SPACING_MAP[a.letterSpacing] || '-0.005em');
  root.style.setProperty('--heading-weight', HEADING_WEIGHT_MAP[a.headingWeight] || '600');
  root.style.setProperty('--wp-dim', `${Math.max(20, Math.min(95, a.wallpaperDim ?? 72)) / 100}`);
  const safeUrl = (a.wallpaperUrl || '').trim();
  if (safeUrl && /^https?:\/\//i.test(safeUrl)) {
    root.style.setProperty('--wp-url', `url("${safeUrl.replace(/"/g, '%22')}")`);
    root.dataset.wallpaper = 'on';
  } else {
    root.style.setProperty('--wp-url', 'none');
    root.dataset.wallpaper = 'off';
  }
  root.style.fontSize = `${scaledPx}px`;

  const mode: ColorMode = bgInfo.isLight ? 'light' : a.colorMode === 'light' ? 'light' : a.colorMode === 'dim' ? 'dim' : 'dark';
  root.dataset.colorMode = mode;
  root.classList.toggle('dark', mode !== 'light');
  root.dataset.cardStyle = a.cardStyle;
  root.dataset.borderStyle = a.borderStyle;
  root.dataset.shadowDepth = a.shadowDepth || 'none';
  root.dataset.glow = a.glowIntensity;
  root.dataset.accentBtns = a.accentButtons ? 'on' : 'off';
  root.dataset.sidebarStyle = a.sidebarStyle;
  root.dataset.sidebarPos = a.sidebarPosition || 'left';
  root.dataset.font = a.font;
  root.dataset.headingFont = a.headingFont;
  root.dataset.headerScale = a.headerScale || 'default';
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
  root.dataset.grayscale = a.grayscale ? 'on' : 'off';
  root.dataset.showCovers = a.showPageCovers === false ? 'off' : 'on';
  root.dataset.showBlocks = a.showBlockEditor === false ? 'off' : 'on';

  // Power-user custom CSS
  let styleEl = document.getElementById('cadence-custom-css') as HTMLStyleElement | null;
  if (a.customCss && a.customCss.trim()) {
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = 'cadence-custom-css';
      document.head.appendChild(styleEl);
    }
    styleEl.textContent = a.customCss;
  } else if (styleEl) {
    styleEl.textContent = '';
  }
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

export function randomAppearancePatch(): Partial<Appearance> {
  const bgs: Exclude<Background, 'custom'>[] = ['black', 'carbon', 'graphite', 'slate', 'midnight', 'navy', 'forest', 'plum', 'espresso'];
  const cardStyles: CardStyle[] = ['tinted', 'solid', 'outline', 'glass', 'minimal', 'elevated', 'neon'];
  const borderStyles: BorderStyle[] = ['none', 'subtle', 'crisp', 'accent', 'glow'];
  const patterns: Pattern[] = ['none', 'dots', 'grid', 'finegrid', 'lines', 'cross', 'mesh', 'stars', 'glow', 'aurora'];
  const fonts: FontChoice[] = ['inter', 'jakarta', 'grotesk', 'mono'];
  const pick = <T,>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)];
  const accent = pick(ACCENTS);
  let secondaryAccent = pick(ACCENTS);
  if (secondaryAccent === accent) secondaryAccent = pick(ACCENTS);
  const cardRadius = pick([8, 14, 18, 22, 26, 30]);
  return {
    presetId: 'custom',
    colorMode: 'dark',
    accent,
    secondaryAccent,
    background: pick(bgs),
    cardStyle: pick(cardStyles),
    borderStyle: pick(borderStyles),
    pattern: pick(patterns),
    patternOpacity: 25 + Math.floor(Math.random() * 45),
    font: pick(fonts),
    cardRadius,
    innerRadius: Math.max(4, Math.round(cardRadius * 0.62)),
    glowIntensity: pick(['off', 'soft', 'vivid'] as GlowLevel[]),
  };
}

export function formatDatePref(dateStr: string | undefined | null, fmt: DateFormat): string {
  if (!dateStr) return '';
  const d = parseLocalDate(dateStr);
  if (!d) return String(dateStr);
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  if (fmt === 'dmy') return `${dd}/${mm}/${yyyy}`;
  if (fmt === 'mdy') return `${mm}/${dd}/${yyyy}`;
  if (fmt === 'ymd') return `${yyyy}-${mm}-${dd}`;
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: yyyy !== new Date().getFullYear() ? 'numeric' : undefined });
}

export function formatTimePref(hhmm: string, fmt: TimeFormat): string {
  if (!hhmm || !hhmm.includes(':')) return hhmm;
  if (fmt === '24h') return hhmm;
  const [hStr, mStr] = hhmm.split(':');
  const h = Number(hStr);
  if (Number.isNaN(h)) return hhmm;
  const suffix = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${mStr} ${suffix}`;
}

export function confirmDeleteIfEnabled(label: string, confirmEnabled: boolean): boolean {
  if (!confirmEnabled || typeof window === 'undefined') return true;
  return window.confirm(`Delete "${label}"? This cannot be undone.`);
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
