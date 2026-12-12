import type { AgeBand } from '../content/types';
import { prayerBookMeta, type BookChapter, type BookPrayer } from './library';

/**
 * Bridges each of the 28 formation shelf prayers into the 729-prayer Prayer Book,
 * so a child or parent who has learned one prayer has a clear next step.
 */
const SHELF_CHAPTERS: Record<string, number[]> = {
  Traditional: [0, 11],
  Marian: [0, 15],
  Mass: [11, 12],
  Forgiveness: [5],
  Bedtime: [6, 8],
  Morning: [7, 12],
  Mealtimes: [7, 9],
  Easter: [8, 15],
  Lent: [15, 5],
  Saints: [6, 11],
};

const MARIAN = /mary|marian|rosary|our lady|hail|madonna|virgin/i;

export type FormationBridge = { chapters: BookChapter[]; prayers: BookPrayer[] };

export function formationBridge(shelf: string, title: string, band: AgeBand, allAges: boolean, limit = 4): FormationBridge {
  const meta = prayerBookMeta();
  const indexes = SHELF_CHAPTERS[shelf] ?? [0];
  const fits = (p: BookPrayer) => allAges || p.a.includes(band);
  const norm = (s: string) => s.toLowerCase().replace(/\(.*?\)/g, '').replace(/^the\s+/, '').replace(/[^a-z ]/g, '').trim();
  const own = norm(title);
  const same = (p: BookPrayer) => { const t = norm(p.t); return t === own || (own.length > 6 && t.includes(own)) || (t.length > 6 && own.includes(t)); };
  let pool = meta.prayers.filter((p) => indexes.includes(p.c) && fits(p) && !same(p));
  if (shelf === 'Marian') {
    const marian = meta.prayers.filter((p) => fits(p) && MARIAN.test(p.t + ' ' + p.s) && !same(p));
    if (marian.length >= limit) pool = marian;
  }
  // Free prayers first, then the order the book keeps, so the bridge is stable and never feels random.
  const ordered = [...pool].sort((a, b) => b.f - a.f || indexes.indexOf(a.c) - indexes.indexOf(b.c));
  const seen = new Set<string>();
  const unique = ordered.filter((p) => { const key = norm(p.t); if (seen.has(key)) return false; seen.add(key); return true; });
  return { chapters: indexes.map((i) => meta.chapters[i]).filter(Boolean), prayers: unique.slice(0, limit) };
}
