import type { AgeBand } from '../content/types';
import metaJson from '../generated/prayer-library/meta.json';
import { requireShard } from '../generated/prayer-library/shards';

/** One prayer in the merged prayer book (index data; the text loads lazily by shard). */
export type BookPrayer = { id: string; t: string; c: number; s: string; w: number; a: string[]; f: 0 | 1; v: 0 | 1; k: number };
export type BookChapter = { id: string; title: string; count: number };
export type BookMeta = { source: { title: string; author: string; publisher: string }; chapters: BookChapter[]; shardSize: number; prayers: BookPrayer[] };
export type BookText = { text: string; rubric: string | null; about: string | null; lang: string; replaced: { kind: string; source: string | null } | null };

export function prayerBookMeta(): BookMeta {
  return metaJson as unknown as BookMeta;
}

const shardCache = new Map<number, Record<string, BookText>>();

/** Loads one shard of prayer texts on first use. */
export function prayerText(id: string): BookText | null {
  const prayer = prayerBookMeta().prayers.find((p) => p.id === id);
  if (!prayer) return null;
  let shard = shardCache.get(prayer.k);
  if (!shard) {
    shard = (requireShard(prayer.k) ?? {}) as Record<string, BookText>;
    shardCache.set(prayer.k, shard);
  }
  return shard[id] ?? null;
}

export function bookPrayersFor(chapterIndex: number, band: AgeBand, allAges: boolean): BookPrayer[] {
  return prayerBookMeta().prayers.filter((p) => p.c === chapterIndex && (allAges || p.a.includes(band)));
}

export function bookPrayerLocked(prayer: BookPrayer, isPremium: boolean): boolean {
  return !isPremium && prayer.f !== 1;
}

export function searchBook(query: string, band: AgeBand, allAges: boolean): BookPrayer[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return prayerBookMeta()
    .prayers.filter((p) => (allAges || p.a.includes(band)) && (p.t + ' ' + p.s).toLowerCase().includes(q))
    .slice(0, 40);
}
