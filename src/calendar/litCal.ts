/**
 * General Roman Calendar 2026–2032 (romcal, MIT) with regional differences.
 * Pure functions over the generated data so they can be tested without the app.
 */
export type CalMeta = { years: number[]; ids: string[]; names: string[]; regions: string[] };
export type DayData = Record<string, [number, string, string][]>;
export type Rank = 'solemnity' | 'sunday' | 'feast' | 'memorial' | 'optional' | 'weekday';
export type Celebration = { id: string; name: string; rank: Rank; colour: string };
export type Season = 'advent' | 'christmas' | 'lent' | 'triduum' | 'easter' | 'ordinary';

const RANKS: Record<string, Rank> = { S: 'solemnity', D: 'sunday', F: 'feast', M: 'memorial', O: 'optional', W: 'weekday' };
const COLOURS: Record<string, string> = { w: 'white', r: 'red', g: 'green', p: 'purple', o: 'rose', k: 'black' };

export function celebrationsOn(date: string, meta: CalMeta, general: DayData, regional?: DayData | null): Celebration[] {
  const rows = regional?.[date] ?? general[date] ?? [];
  return rows.map(([index, rank, colour]) => ({
    id: meta.ids[index] ?? 'unknown',
    name: meta.names[index] ?? '',
    rank: RANKS[rank] ?? 'weekday',
    colour: COLOURS[colour] ?? 'green',
  }));
}

function iso(d: Date): string {
  return d.toISOString().slice(0, 10);
}
function utc(date: string): Date {
  return new Date(date + 'T00:00:00Z');
}
export function addDays(date: string, days: number): string {
  const d = utc(date);
  d.setUTCDate(d.getUTCDate() + days);
  return iso(d);
}

/** Gregorian Easter (Anonymous algorithm). */
export function easter(year: number): string {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return year + '-' + String(month).padStart(2, '0') + '-' + String(day).padStart(2, '0');
}

/** First Sunday of Advent: the Sunday from 27 November to 3 December. */
export function adventStart(year: number): string {
  const d = utc(year + '-12-03');
  d.setUTCDate(d.getUTCDate() - d.getUTCDay());
  return iso(d);
}

/** Baptism of the Lord: the Sunday after 6 January (Monday 7 or 8 January when Epiphany falls then). */
export function baptismOfTheLord(year: number): string {
  const d = utc(year + '-01-07');
  while (d.getUTCDay() !== 0) d.setUTCDate(d.getUTCDate() + 1);
  return iso(d);
}

export function seasonOn(date: string): Season {
  const year = Number(date.slice(0, 4));
  const e = easter(year);
  if (date >= adventStart(year) && date < year + '-12-25') return 'advent';
  if (date >= year + '-12-25' || date <= baptismOfTheLord(year)) return 'christmas';
  const ash = addDays(e, -46);
  if (date >= ash && date < addDays(e, -3)) return 'lent';
  if (date >= addDays(e, -3) && date < e) return 'triduum';
  if (date >= e && date <= addDays(e, 49)) return 'easter';
  return 'ordinary';
}

/** Sunday lectionary cycle: the year Advent begins, mod 3 (0 → A, 1 → B, 2 → C). */
export function sundayCycle(date: string): 'A' | 'B' | 'C' {
  const year = Number(date.slice(0, 4));
  const liturgicalYear = date >= adventStart(year) ? year : year - 1;
  return (['A', 'B', 'C'] as const)[liturgicalYear % 3];
}

export function nextSunday(date: string): string {
  const d = utc(date);
  d.setUTCDate(d.getUTCDate() + ((7 - d.getUTCDay()) % 7));
  return iso(d);
}

/** Holy Days of Obligation in the universal law (canon 1246 §1). Bishops' conferences may transfer or lift some. */
export const HOLY_DAY_IDS = [
  'mary_mother_of_god',
  'epiphany_of_the_lord',
  'joseph_spouse_of_mary',
  'ascension_of_the_lord',
  'most_holy_body_and_blood_of_christ',
  'peter_and_paul_apostles',
  'assumption_of_the_blessed_virgin_mary',
  'all_saints',
  'immaculate_conception_of_the_blessed_virgin_mary',
  'nativity_of_the_lord',
] as const;

export const HOLY_DAY_NOTE =
  'These are the holy days in the Church’s universal law. Your bishops may move some to a Sunday or lift the obligation, so check your diocese.';

export function holyDaysIn(year: number, meta: CalMeta, general: DayData, regional?: DayData | null): { date: string; id: string; name: string }[] {
  const out: { date: string; id: string; name: string }[] = [];
  const days = { ...general, ...(regional ?? {}) };
  for (const date of Object.keys(days).sort()) {
    if (!date.startsWith(String(year))) continue;
    for (const c of celebrationsOn(date, meta, general, regional)) {
      if ((HOLY_DAY_IDS as readonly string[]).includes(c.id)) out.push({ date, id: c.id, name: c.name });
    }
  }
  return out;
}
