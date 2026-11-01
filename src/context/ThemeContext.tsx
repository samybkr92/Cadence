'use client';

import React, { createContext, useContext } from 'react';

export interface ThemeConfig {
  key: string;
  hex: string;
  glow: string;
  badgeBg: string;
}

const MONOCHROME_THEME: ThemeConfig = {
  key: 'monochrome',
  hex: '#ffffff',
  glow: 'rgba(255, 255, 255, 0.15)',
  badgeBg: 'rgba(255, 255, 255, 0.08)',
};

interface ThemeContextType {
  theme: ThemeConfig;
}

const ThemeContext = createContext<ThemeContextType>({
  theme: MONOCHROME_THEME,
});

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <ThemeContext.Provider value={{ theme: MONOCHROME_THEME }}>
      {children}
    </ThemeContext.Provider>
  );
};

export function useTheme() {
  return useContext(ThemeContext);
}
