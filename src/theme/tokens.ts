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
  /** Antique liturgical gold, for accents and active states (not small text). */
  accent: string;
  shadow: string;
};

export const lightColors: Palette = {
  bg: '#FAF7F2',
  bgDeep: '#F1EBE0',
  surface: '#FFFFFF',
  surfaceAlt: '#F6F1E8',
  ink: '#1B2A4A',
  inkSoft: '#36435C',
  muted: '#5C6470',
  gold: '#8A6A3B',
  goldSoft: '#F1E7D3',
  sage: '#56705A',
  sageSoft: '#E8EFE7',
  danger: '#8C3A3A',
  dangerSoft: '#F6E6E4',
  line: '#EAE3D5',
  white: '#FFFFFF',
  locked: '#A48A62',
  accent: '#B08D57',
  shadow: '#1B2A4A',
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
  accent: '#C9A66B',
  shadow: '#000000',
};

/** Mutable palette. ThemeProvider copies light or dark into this object before children render. */
export const colors: Palette = { ...lightColors };

export function applyColors(next: Palette): void {
  Object.assign(colors, next);
}

/** Muted editorial accents (formerly bright tile colours). */
export const tiles = {
  games: '#3F5A86',
  prayers: '#56705A',
  printables: '#6A5A86',
  saint: '#B08D57',
  calendar: '#3E6E73',
  parent: '#8A4F5E',
};

export const elevation = {
  card: { shadowColor: '#1B2A4A', shadowOpacity: 0.06, shadowRadius: 14, shadowOffset: { width: 0, height: 4 }, elevation: 2 },
  raised: { shadowColor: '#1B2A4A', shadowOpacity: 0.1, shadowRadius: 20, shadowOffset: { width: 0, height: 8 }, elevation: 4 },
} as const;

export const space = {
  xs: 6,
  sm: 10,
  md: 16,
  lg: 22,
  xl: 32,
};

export const radius = {
  sm: 12,
  md: 20,
  lg: 28,
  pill: 999,
};
