export type SaintSymbol = 'cross' | 'rose' | 'keys' | 'book' | 'bird' | 'flame' | 'heart' | 'star' | 'lily' | 'shell';

export type SaintMarkModel = {
  letter: string;
  symbol: SaintSymbol;
  wash: string;
  ink: string;
  caption: string;
};

const WASHES = ['#1B4D3E', '#1B2A4A', '#6B2D5B', '#8C3A3A', '#8C6A32', '#1F4E79', '#3E4C68', '#5C3B1E'];

export function saintMark(saint: { id: string; name: string; role?: string | null; patronage?: string[] | null }): SaintMarkModel {
  const blob = `${saint.name} ${saint.role ?? ''} ${(saint.patronage ?? []).join(' ')}`.toLowerCase();
  const symbol = symbolFor(blob);
  let hash = 0;
  for (const char of saint.id) hash = (hash * 33 + char.charCodeAt(0)) >>> 0;
  const wash = WASHES[hash % WASHES.length] ?? WASHES[0];
  const letter = letterFor(saint.name);
  return {
    letter,
    symbol,
    wash,
    ink: '#F7F1E6',
    caption: `${saint.name}. An original mark for this feast, not a portrait.`,
  };
}

function letterFor(name: string): string {
  const rest = name.replace(/^(Saint|St\.?|Blessed|Pope|The)\s+/i, '').trim();
  const char = rest.replace(/[^A-Za-zÀ-ÿ]/g, '')[0];
  return (char || name[0] || '†').toUpperCase();
}

function symbolFor(blob: string): SaintSymbol {
  if (/therese|thérèse|rose|flower|mary|maria|guadalupe|rosary/.test(blob)) return 'rose';
  if (/peter|key|pope/.test(blob)) return 'keys';
  if (/paul|scholar|doctor|bible|book|augustine|jerome|aquinas/.test(blob)) return 'book';
  if (/francis|animal|creature|kateri|creation/.test(blob)) return 'bird';
  if (/spirit|pentecost|fire|lucy|light/.test(blob)) return 'flame';
  if (/heart|love|charity/.test(blob)) return 'heart';
  if (/joseph|worker|lily/.test(blob)) return 'lily';
  if (/james|pilgrim|shell|baptism/.test(blob)) return 'shell';
  if (/angel|michael|gabriel|raphael|star/.test(blob)) return 'star';
  if (/cross|jesus|christ|john/.test(blob)) return 'cross';
  return 'cross';
}
