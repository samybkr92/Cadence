'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

export type AccentThemeKey = 'monochrome' | 'tangerine' | 'emerald' | 'cyan' | 'violet' | 'amber';

export interface AccentTheme {
  key: AccentThemeKey;
  label: string;
  hex: string;
  glow: string;
  badgeBg: string;
  borderHover: string;
}

export const ACCENT_THEMES: Record<AccentThemeKey, AccentTheme> = {
  monochrome: {
    key: 'monochrome',
    label: 'Pure Monochrome',
    hex: '#ffffff',
    glow: 'rgba(255, 255, 255, 0.2)',
    badgeBg: 'rgba(255, 255, 255, 0.1)',
    borderHover: 'rgba(255, 255, 255, 0.3)',
  },
  tangerine: {
    key: 'tangerine',
    label: 'Cyber Tangerine',
    hex: '#ff4522',
    glow: 'rgba(255, 69, 34, 0.25)',
    badgeBg: 'rgba(255, 69, 34, 0.12)',
    borderHover: 'rgba(255, 69, 34, 0.4)',
  },
  emerald: {
    key: 'emerald',
    label: 'Matrix Emerald',
    hex: '#10b981',
    glow: 'rgba(16, 185, 129, 0.25)',
    badgeBg: 'rgba(16, 185, 129, 0.12)',
    borderHover: 'rgba(16, 185, 129, 0.4)',
  },
  cyan: {
    key: 'cyan',
    label: 'Tokyo Cyan',
    hex: '#06b6d4',
    glow: 'rgba(6, 182, 212, 0.25)',
    badgeBg: 'rgba(6, 182, 212, 0.12)',
    borderHover: 'rgba(6, 182, 212, 0.4)',
  },
  violet: {
    key: 'violet',
    label: 'Synth Violet',
    hex: '#8b5cf6',
    glow: 'rgba(139, 92, 246, 0.25)',
    badgeBg: 'rgba(139, 92, 246, 0.12)',
    borderHover: 'rgba(139, 92, 246, 0.4)',
  },
  amber: {
    key: 'amber',
    label: 'Solar Amber',
    hex: '#f59e0b',
    glow: 'rgba(245, 158, 11, 0.25)',
    badgeBg: 'rgba(245, 158, 11, 0.12)',
    borderHover: 'rgba(245, 158, 11, 0.4)',
  },
};

interface ThemeContextType {
  theme: AccentTheme;
  setThemeKey: (key: AccentThemeKey) => void;
}

const ThemeContext = createContext<ThemeContextType>({
  theme: ACCENT_THEMES.monochrome,
  setThemeKey: () => {},
});

const THEME_STORAGE_KEY = 'cadence_theme_accent';

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [themeKey, setThemeKeyInternal] = useState<AccentThemeKey>('monochrome');

  useEffect(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY) as AccentThemeKey;
      if (saved && ACCENT_THEMES[saved]) {
        setThemeKeyInternal(saved);
      }
    } catch (e) {}
  }, []);

  const setThemeKey = (key: AccentThemeKey) => {
    setThemeKeyInternal(key);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, key);
    } catch (e) {}
  };

  const activeTheme = ACCENT_THEMES[themeKey] || ACCENT_THEMES.monochrome;

  useEffect(() => {
    if (typeof document !== 'undefined') {
      const root = document.documentElement;
      root.style.setProperty('--accent-color', activeTheme.hex);
      root.style.setProperty('--accent-glow', activeTheme.glow);
      root.style.setProperty('--accent-badge-bg', activeTheme.badgeBg);
      root.style.setProperty('--accent-border-hover', activeTheme.borderHover);
    }
  }, [activeTheme]);

  return (
    <ThemeContext.Provider value={{ theme: activeTheme, setThemeKey }}>
      {children}
    </ThemeContext.Provider>
  );
};

export function useTheme() {
  return useContext(ThemeContext);
}

