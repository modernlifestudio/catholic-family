export const LANG_CODES = ['en', 'es', 'pt', 'it', 'la'] as const;
export type LangCode = (typeof LANG_CODES)[number];

export const LANG_OPTIONS: { code: LangCode; label: string }[] = [
  { code: 'en', label: 'English' },
  { code: 'es', label: 'Español' },
  { code: 'pt', label: 'Português' },
  { code: 'it', label: 'Italiano' },
  { code: 'la', label: 'Latina' },
];

export function normalizeLang(value: string | undefined | null): LangCode {
  const text = (value ?? '').trim().toLowerCase();
  if (text.startsWith('es') || text.includes('span') || text.includes('españ')) return 'es';
  if (text.startsWith('pt') || text.includes('portugu')) return 'pt';
  if (text.startsWith('it') || text.includes('ital')) return 'it';
  if (text === 'la' || text.startsWith('lat')) return 'la';
  if (text === 'en' || text.startsWith('en') || text.includes('english')) return 'en';
  return 'en';
}

export function langLabel(code: LangCode): string {
  return LANG_OPTIONS.find((item) => item.code === code)?.label ?? 'English';
}
