import { saints } from '../content/catalog';
import { feastMonth, matchesQuery } from '../logic/uxWave2';
import { UK_IRISH_SAINTS } from './ukSaints';

export type SaintTheme = 'children' | 'learning' | 'healing' | 'work' | 'mission' | 'martyrs' | 'mary' | 'family';

export const SAINT_THEMES: { id: SaintTheme; label: string; pattern: RegExp }[] = [
  { id: 'mary', label: 'Our Lady', pattern: /\bBVM\b|\bMary\b|Our Lady/i },
  { id: 'martyrs', label: 'Martyrs', pattern: /martyr/i },
  { id: 'children', label: 'Children and young people', pattern: /child|youth|young|student|babies|scout/i },
  { id: 'family', label: 'Families and parents', pattern: /famil|mother|father|parent|marri/i },
  { id: 'learning', label: 'Learning and writing', pattern: /scholar|learn|teach|student|writer|poet|histor|doctor of the church|school/i },
  { id: 'healing', label: 'Healing and the sick', pattern: /sick|ill|heal|hospital|nurse|doctor|physician|pilgrim/i },
  { id: 'work', label: 'Work and craft', pattern: /work|farmer|craft|metal|carpenter|fisher|lawyer|engineer|musician|business/i },
  { id: 'mission', label: 'Missionaries', pattern: /mission|apostle|evangel|convert/i },
];

export type SaintRow = { key: string; name: string; feast: string; line: string; uk: boolean; spotlightId?: string; catalogId?: string; search: string };

let cache: SaintRow[] | null = null;

/** Every saint in the library plus the UK and Irish spotlight, one row each (spotlight wins). */
export function saintRows(): SaintRow[] {
  if (cache) return cache;
  const spot = new Map(UK_IRISH_SAINTS.filter((s) => s.catalogId).map((s) => [s.catalogId as string, s]));
  const rows: SaintRow[] = UK_IRISH_SAINTS.map((s) => ({
    key: 'uk-' + s.id,
    name: s.name,
    feast: s.feast,
    line: s.nation + ' · ' + s.patronage.slice(0, 2).join(', '),
    uk: true,
    spotlightId: s.id,
    catalogId: s.catalogId,
    search: [s.name, s.nation, s.patronage.join(' '), s.older].join(' '),
  }));
  for (const saint of saints) {
    if (spot.has(saint.id)) continue;
    rows.push({
      key: 'cat-' + saint.id,
      name: saint.name,
      feast: saint.feastDate,
      line: [saint.role, saint.patronage.slice(0, 2).join(', ')].filter(Boolean).join(' · '),
      uk: false,
      catalogId: saint.id,
      search: [saint.name, saint.role, saint.patronage.join(' ')].join(' '),
    });
  }
  rows.sort((a, b) => (a.feast < b.feast ? -1 : a.feast > b.feast ? 1 : a.name.localeCompare(b.name)));
  cache = rows;
  return rows;
}

export type SaintFilter = { query?: string; month?: number | null; theme?: SaintTheme | null; ukOnly?: boolean };

export function filterSaints(rows: SaintRow[], f: SaintFilter): SaintRow[] {
  const theme = f.theme ? SAINT_THEMES.find((t) => t.id === f.theme) : null;
  return rows.filter(
    (r) =>
      (!f.ukOnly || r.uk) &&
      (!f.month || feastMonth(r.feast) === f.month) &&
      (!theme || theme.pattern.test(r.search)) &&
      matchesQuery([r.search], f.query ?? ''),
  );
}
