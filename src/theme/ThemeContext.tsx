import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { useColorScheme } from 'react-native';
import type { Appearance } from '../logic/family';
import { useFamily } from '../state/FamilyContext';
import { applyColors, darkColors, lightColors, type Palette } from './tokens';

type ThemeValue = {
  appearance: Appearance;
  resolved: 'light' | 'dark';
  palette: Palette;
};

const ThemeContext = createContext<ThemeValue>({
  appearance: 'system',
  resolved: 'light',
  palette: lightColors,
});

export function ThemeProvider({ children }: { children: ReactNode }) {
  const { family } = useFamily();
  const system = useColorScheme();
  const appearance: Appearance = family?.appearance ?? 'system';
  const resolved: 'light' | 'dark' = appearance === 'system' ? (system === 'dark' ? 'dark' : 'light') : appearance;
  const palette = resolved === 'dark' ? darkColors : lightColors;
  applyColors(palette);
  const value = useMemo(() => ({ appearance, resolved, palette }), [appearance, resolved, palette]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeValue {
  return useContext(ThemeContext);
}
