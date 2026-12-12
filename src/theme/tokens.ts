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
  /** Correct-answer and matched states. */
  success: string;
  successSoft: string;
  successInk: string;
  /** Gentle not-quite state (never red alarm). */
  tryAgain: string;
  tryAgainSoft: string;
  tryAgainInk: string;
  /** Selected chips, tabs and cards. */
  selectedBg: string;
  selectedInk: string;
  /** Small word chips (e.g. Listen for). */
  chipBg: string;
  chipInk: string;
  /** Glyph colour on liturgical tiles. */
  onTile: string;
  /** Colouring and printable paper stays white in both modes. */
  paper: string;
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
  success: '#3F6B4A',
  successSoft: '#E4EEE5',
  successInk: '#1F3B27',
  tryAgain: '#8A6A3B',
  tryAgainSoft: '#F6EEDD',
  tryAgainInk: '#4A3718',
  selectedBg: '#1B2A4A',
  selectedInk: '#FAF7F2',
  chipBg: '#F1E7D3',
  chipInk: '#1B2A4A',
  onTile: '#FFFFFF',
  paper: '#FFFFFF',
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
  success: '#A9C6AA',
  successSoft: '#22352A',
  successInk: '#DDEBDD',
  tryAgain: '#E4C78A',
  tryAgainSoft: '#3A3122',
  tryAgainInk: '#F3E3BF',
  selectedBg: '#E4C78A',
  selectedInk: '#12161E',
  chipBg: '#3C3426',
  chipInk: '#F6F1E8',
  onTile: '#FFFFFF',
  paper: '#FFFFFF',
};

/** Mutable palette. ThemeProvider copies light or dark into this object before children render. */
export const colors: Palette = { ...lightColors };

export function applyColors(next: Palette): void {
  Object.assign(colors, next);
}

/** Muted editorial accents (formerly bright tile colours). */
export const tiles = {
  games: '#2E4369',
  prayers: '#4F6B55',
  printables: '#5B4A7A',
  saint: '#7A5C2E',
  calendar: '#3E6E73',
  parent: '#8A4F5E',
};

/** Muted liturgical tones for icon tiles. Each keeps white glyphs at 4.5:1 or better. */
export const liturgical = {
  violet: '#5B4A7A',
  rose: '#8A4F5E',
  green: '#4F6B55',
  gold: '#7A5C2E',
  navy: '#2E4369',
  teal: '#3E6E73',
  red: '#8C3A3A',
} as const;

/** Apple HIG minimum, and generous targets for the youngest bands. */
export const touch = { min: 44, kid: 56, toddler: 64 } as const;

/** Type ramp. Body text never goes below 12pt; kid ramp is used for ages 2-4 and 5-7. */
export const type = {
  display: { fontSize: 34, lineHeight: 40 },
  title: { fontSize: 27, lineHeight: 33 },
  heading: { fontSize: 19, lineHeight: 25 },
  body: { fontSize: 17, lineHeight: 26 },
  small: { fontSize: 15, lineHeight: 21 },
  label: { fontSize: 12.5, lineHeight: 17 },
  caption: { fontSize: 13, lineHeight: 18 },
} as const;

export const kidType = {
  display: { fontSize: 36, lineHeight: 42 },
  title: { fontSize: 29, lineHeight: 35 },
  heading: { fontSize: 22, lineHeight: 28 },
  body: { fontSize: 20, lineHeight: 30 },
  small: { fontSize: 17, lineHeight: 24 },
  label: { fontSize: 13.5, lineHeight: 18 },
  caption: { fontSize: 14, lineHeight: 19 },
} as const;

/** Large text never clips fixed controls; body copy may grow further. */
export const fontScale = { control: 1.35, body: 1.6 } as const;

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
