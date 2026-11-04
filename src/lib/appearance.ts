'use client';

import { useEffect, useState } from 'react';

export type Shape = 'sharp' | 'soft' | 'round';
export type CardStyle = 'tinted' | 'solid' | 'outline';
export type Background = 'black' | 'graphite' | 'midnight' | 'forest' | 'plum';
export type TextSize = 'sm' | 'md' | 'lg';
export type FontChoice = 'inter' | 'display' | 'mono';
export type Pattern = 'none' | 'dots' | 'grid' | 'glow';
export type IconStyle = 'color' | 'mono';
export type CellShape = 'square' | 'rounded' | 'circle';

export interface Appearance {
  accent: string;
  shape: Shape;
  cardStyle: CardStyle;
  background: Background;
  textSize: TextSize;
  font: FontChoice;
  pattern: Pattern;
  iconStyle: IconStyle;
  cellShape: CellShape;
}

export const ACCENTS = ['#60a5fa', '#4ade80', '#a78bfa', '#fb7185', '#fb923c', '#facc15', '#2dd4bf', '#f472b6', '#e4e4e7'];

export const BACKGROUNDS: Record<Background, { label: string; value: string }> = {
  black: { label: 'Black', value: '#000000' },
  graphite: { label: 'Graphite', value: '#0e0f12' },
  midnight: { label: 'Midnight', value: '#070b16' },
  forest: { label: 'Forest', value: '#06100c' },
  plum: { label: 'Plum', value: '#0f0812' },
};

export const SHAPES: Record<Shape, { label: string; card: string; inner: string }> = {
  sharp: { label: 'Sharp', card: '8px', inner: '6px' },
  soft: { label: 'Soft', card: '18px', inner: '12px' },
  round: { label: 'Round', card: '28px', inner: '16px' },
};

const TEXT: Record<TextSize, string> = { sm: '16px', md: '17px', lg: '18.5px' };

export const DEFAULT_APPEARANCE: Appearance = {
  accent: '#60a5fa',
  shape: 'round',
  cardStyle: 'tinted',
  background: 'black',
  textSize: 'md',
  font: 'inter',
  pattern: 'none',
  iconStyle: 'color',
  cellShape: 'rounded',
};

const KEY = 'cadence_appearance';
const EVENT = 'cadence:appearance-change';

export function readAppearance(): Appearance {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return { ...DEFAULT_APPEARANCE, ...JSON.parse(raw) };
  } catch {}
  return DEFAULT_APPEARANCE;
}

export function applyAppearance(a: Appearance) {
  const root = document.documentElement;
  root.style.setProperty('--accent', a.accent);
  root.style.setProperty('--r-card', SHAPES[a.shape].card);
  root.style.setProperty('--r-inner', SHAPES[a.shape].inner);
  root.style.setProperty('--ws-bg', BACKGROUNDS[a.background].value);
  root.style.fontSize = TEXT[a.textSize];
  root.dataset.cardStyle = a.cardStyle;
  root.dataset.font = a.font;
  root.dataset.pattern = a.pattern;
  root.dataset.icons = a.iconStyle;
  root.style.setProperty('--cell-r', a.cellShape === 'circle' ? '9999px' : a.cellShape === 'square' ? '2px' : '7px');
}

export function saveAppearance(a: Appearance) {
  try {
    localStorage.setItem(KEY, JSON.stringify(a));
  } catch {}
  applyAppearance(a);
  window.dispatchEvent(new CustomEvent(EVENT));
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
    window.addEventListener(EVENT, load);
    return () => window.removeEventListener(EVENT, load);
  }, []);
  const update = (patch: Partial<Appearance>) => saveAppearance({ ...readAppearance(), ...patch });
  return { appearance, update, reset: () => saveAppearance(DEFAULT_APPEARANCE) };
}
