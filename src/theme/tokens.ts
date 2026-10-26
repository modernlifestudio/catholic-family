export type Palette = {
  bg: string;
  bgDeep: string;
  surface: string;
  surfaceAlt: string;
  ink: string;
  inkSoft: string;
  muted: string;
  gold: string;
  goldSoft: string;
  sage: string;
  sageSoft: string;
  danger: string;
  dangerSoft: string;
  line: string;
  white: string;
  locked: string;
};

export const lightColors: Palette = {
  bg: '#F7F2EA',
  bgDeep: '#E9E0D0',
  surface: '#FFFBF5',
  surfaceAlt: '#F7F1E6',
  ink: '#1B2A4A',
  inkSoft: '#3E4C68',
  muted: '#6E6256',
  gold: '#8C6A32',
  goldSoft: '#E7D7B8',
  sage: '#5E7360',
  sageSoft: '#E3EBE3',
  danger: '#8C3A3A',
  dangerSoft: '#F6E6E4',
  line: '#E3D8C6',
  white: '#FFFcf7',
  locked: '#A48A62',
};

export const darkColors: Palette = {
  bg: '#12161E',
  bgDeep: '#0C1016',
  surface: '#1C2433',
  surfaceAlt: '#243044',
  ink: '#F6F1E8',
  inkSoft: '#E4D8C6',
  muted: '#C4B39A',
  gold: '#E4C78A',
  goldSoft: '#3C3426',
  sage: '#A9C6AA',
  sageSoft: '#243028',
  danger: '#F0B4B0',
  dangerSoft: '#3A2424',
  line: '#334055',
  white: '#F6F1E8',
  locked: '#E4C78A',
};

/** Mutable palette. ThemeProvider copies light or dark into this object before children render. */
export const colors: Palette = { ...lightColors };

export function applyColors(next: Palette): void {
  Object.assign(colors, next);
}

export const tiles = {
  games: '#3B82F6',
  prayers: '#2FAE6A',
  printables: '#7C5CDB',
  saint: '#F0A04B',
  calendar: '#14A3A3',
  parent: '#E85A8C',
};

export const space = {
  xs: 6,
  sm: 10,
  md: 16,
  lg: 22,
  xl: 32,
};

export const radius = {
  sm: 12,
  md: 18,
  lg: 26,
  pill: 999,
};
