import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { useColorScheme } from 'react-native';
import type { Appearance } from '../logic/family';
import { isYoungBand } from '../logic/uxWave1';
import { useFamily } from '../state/FamilyContext';
import { applyColors, darkColors, lightColors, type Palette } from './tokens';

type ThemeValue = {
  appearance: Appearance;
  resolved: 'light' | 'dark';
  palette: Palette;
  /** True when the active child is in the 2-4 or 5-7 band: larger type and touch targets. */
  kid: boolean;
};

const ThemeContext = createContext<ThemeValue>({
  appearance: 'system',
  resolved: 'light',
  palette: lightColors,
  kid: false,
});

export function ThemeProvider({ children }: { children: ReactNode }) {
  const { family, ageBand } = useFamily();
  const kid = isYoungBand(ageBand);
  const system = useColorScheme();
  const appearance: Appearance = family?.appearance ?? 'system';
  const resolved: 'light' | 'dark' = appearance === 'system' ? (system === 'dark' ? 'dark' : 'light') : appearance;
  const palette = resolved === 'dark' ? darkColors : lightColors;
  applyColors(palette);
  const value = useMemo(() => ({ appearance, resolved, palette, kid }), [appearance, resolved, palette, kid]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeValue {
  return useContext(ThemeContext);
}
