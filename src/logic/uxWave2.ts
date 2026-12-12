/** Wave 2 pure helpers: rosary, novenas, I Spy, saints filters and search. No streaks, no scores. */

export type MysterySetId = 'joyful' | 'sorrowful' | 'glorious' | 'luminous';

/** The weekly pattern the Church suggests (St John Paul II, Rosarium Virginis Mariae 38). 0 = Sunday. */
export const MYSTERY_BY_WEEKDAY: MysterySetId[] = ['glorious', 'joyful', 'sorrowful', 'glorious', 'luminous', 'sorrowful', 'joyful'];

export function mysteryForDate(iso: string): MysterySetId {
  const [y, m, d] = iso.split('-').map(Number);
  return MYSTERY_BY_WEEKDAY[new Date(Date.UTC(y, m - 1, d)).getUTCDay()];
}

/** Bead position: decade 0-4, bead 0-9. Moving on never records a tally. */
export type BeadPosition = { decade: number; bead: number };

export function nextBead(p: BeadPosition): BeadPosition | 'done' {
  if (p.bead < 9) return { decade: p.decade, bead: p.bead + 1 };
  if (p.decade < 4) return { decade: p.decade + 1, bead: 0 };
  return 'done';
}

export function previousBead(p: BeadPosition): BeadPosition {
  if (p.bead > 0) return { decade: p.decade, bead: p.bead - 1 };
  if (p.decade > 0) return { decade: p.decade - 1, bead: 9 };
  return p;
}

/** Novena days a family has prayed, by novena id. Catch-up is always allowed. */
export type NovenaProgress = Record<string, number[]>;

export function toggleNovenaDay(progress: NovenaProgress, novenaId: string, day: number): NovenaProgress {
  if (day < 1 || day > 9) return progress;
  const current = progress[novenaId] ?? [];
  const next = current.includes(day) ? current.filter((d) => d !== day) : [...current, day].sort((a, b) => a - b);
  return { ...progress, [novenaId]: next };
}

/** The gentle "where we are" line: the next day not yet prayed. Never a streak or a count of misses. */
export function novenaNextDay(progress: NovenaProgress, novenaId: string): number | null {
  const done = progress[novenaId] ?? [];
  for (let day = 1; day <= 9; day += 1) if (!done.includes(day)) return day;
  return null;
}

export function novenaLine(progress: NovenaProgress, novenaId: string): string {
  const next = novenaNextDay(progress, novenaId);
  if (next === null) return 'All nine days prayed. Thank God together.';
  if (next === 1 && !(progress[novenaId] ?? []).length) return 'Begin on any day. Nine days of prayer.';
  return 'Next: Day ' + next + ' of 9';
}

/** I Spy at Mass: spotted items for one Sunday, kept on the device. */
export type SpyState = { date: string; spotted: string[] };

export function toggleSpy(state: SpyState, date: string, id: string): SpyState {
  const base = state.date === date ? state.spotted : [];
  return { date, spotted: base.includes(id) ? base.filter((x) => x !== id) : [...base, id] };
}

export function spottedOn(state: SpyState, date: string): string[] {
  return state.date === date ? state.spotted : [];
}

/** Month number (1-12) from an MM-DD feast date. */
export function feastMonth(feast: string): number {
  return Number(feast.slice(0, 2));
}

export const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export function formatFeast(feast: string): string {
  const day = Number(feast.slice(3, 5));
  return day + ' ' + MONTH_NAMES[feastMonth(feast) - 1];
}

/** Case- and accent-insensitive word search across a few fields. */
export function matchesQuery(fields: string[], query: string): boolean {
  const norm = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const words = norm(query).split(/\s+/).filter(Boolean);
  if (!words.length) return true;
  const hay = norm(fields.join(' '));
  return words.every((w) => hay.includes(w));
}
