/** Wave 3 pure helpers: global search, favourites collections and step navigation. No streaks, no scores. */

export type GlobalKind = 'prayer' | 'story' | 'saint' | 'quiz' | 'sacrament' | 'coach' | 'station' | 'quiet' | 'question' | 'lectio' | 'custom';
export type GlobalDoc = { kind: GlobalKind; id: string; title: string; text: string; ageGroup?: string | null };

export const GLOBAL_KIND_LABEL: Record<GlobalKind, string> = {
  prayer: 'Prayer', story: 'Bible story', saint: 'Saint', quiz: 'Quiz', sacrament: 'Sacrament prep', coach: 'Parent coach',
  station: 'Stations of the Cross', quiet: 'Quiet Page', question: 'Big question', lectio: 'Lectio Divina', custom: 'Home custom',
};

const norm = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

/** Ranked, accent-insensitive search. Every word must match; title matches rank higher. */
export function globalSearch(docs: readonly GlobalDoc[], query: string, kinds: GlobalKind[] | null = null, limit = 80): GlobalDoc[] {
  const words = norm(query).split(/[^a-z0-9]+/).filter((w) => w.length > 1);
  if (!words.length) return [];
  const ranked: { doc: GlobalDoc; rank: number }[] = [];
  for (const doc of docs) {
    if (kinds && kinds.length && !kinds.includes(doc.kind)) continue;
    const title = norm(doc.title);
    const hay = title + ' ' + norm(doc.text);
    if (!words.every((w) => hay.includes(w))) continue;
    let rank = 0;
    for (const w of words) rank += title.startsWith(w) ? 5 : title.includes(w) ? 3 : 1;
    ranked.push({ doc, rank });
  }
  ranked.sort((a, b) => b.rank - a.rank || a.doc.title.localeCompare(b.doc.title));
  const seen = new Set<string>();
  const out: GlobalDoc[] = [];
  for (const row of ranked) {
    const key = row.doc.kind + ':' + row.doc.id;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(row.doc);
    if (out.length >= limit) break;
  }
  return out;
}

/** Where a search result or saved item opens. */
export function routeFor(kind: GlobalKind | 'uk-saint', id: string): { pathname: string; params?: Record<string, string> } {
  switch (kind) {
    case 'prayer': return { pathname: '/prayer/[id]', params: { id } };
    case 'story': return { pathname: '/story/[id]', params: { id } };
    case 'saint': return { pathname: '/saint/[id]', params: { id } };
    case 'uk-saint': return { pathname: '/saints/uk/[id]', params: { id } };
    case 'quiz': return { pathname: '/quiz/[id]', params: { id } };
    case 'sacrament': return { pathname: '/sacrament-prep/[id]', params: { id } };
    case 'coach': return { pathname: '/parent-coach' };
    case 'station': return { pathname: '/stations/[n]', params: { n: id } };
    case 'quiet': return { pathname: '/quiet-pages/[id]', params: { id } };
    case 'question': return { pathname: '/big-questions/[id]', params: { id } };
    case 'lectio': return { pathname: '/lectio/[id]', params: { id } };
    case 'custom': return { pathname: '/customs' };
  }
}

/** Favourites: simple named collections, kept on this device. */
export type CollectionId = 'saved' | 'bedtime' | 'sunday' | 'saints';
export const COLLECTIONS: { id: CollectionId; label: string }[] = [
  { id: 'saved', label: 'Saved' },
  { id: 'bedtime', label: 'Bedtime' },
  { id: 'sunday', label: 'Sunday' },
  { id: 'saints', label: 'Favourite Saints' },
];
export type FavKind = 'prayer' | 'story' | 'saint' | 'uk-saint' | 'coach' | 'station' | 'question' | 'lectio';
export type FavItem = { kind: FavKind; id: string; title: string };
export type Collections = Record<CollectionId, FavItem[]>;

export function emptyCollections(): Collections {
  return { saved: [], bedtime: [], sunday: [], saints: [] };
}

const same = (a: FavItem, b: { kind: string; id: string }) => a.kind === b.kind && a.id === b.id;

export function inCollection(c: Collections, collection: CollectionId, item: { kind: string; id: string }): boolean {
  return (c[collection] ?? []).some((x) => same(x, item));
}

export function toggleInCollection(c: Collections, collection: CollectionId, item: FavItem): Collections {
  const list = c[collection] ?? [];
  const next = list.some((x) => same(x, item)) ? list.filter((x) => !same(x, item)) : [item, ...list];
  return { ...c, [collection]: next };
}

export function collectionsOf(c: Collections, item: { kind: string; id: string }): CollectionId[] {
  return COLLECTIONS.map((x) => x.id).filter((id) => inCollection(c, id, item));
}

/** Tolerant parse of stored data: unknown keys and malformed rows are dropped. */
export function parseCollections(raw: string | null): Collections {
  const base = emptyCollections();
  if (!raw) return base;
  try {
    const data = JSON.parse(raw) as Partial<Record<string, unknown>>;
    for (const { id } of COLLECTIONS) {
      const list = data[id];
      if (Array.isArray(list)) base[id] = list.filter((x): x is FavItem => !!x && typeof x === 'object' && typeof (x as FavItem).id === 'string' && typeof (x as FavItem).kind === 'string').map((x) => ({ kind: x.kind, id: x.id, title: String(x.title ?? '') }));
    }
  } catch {
    return base;
  }
  return base;
}

export type KeyValueStorage = { getItem: (key: string) => Promise<string | null>; setItem: (key: string, value: string) => Promise<void> };
export const FAVOURITES_KEY = 'catholic-family-collections-v1';

/** A favourites store over any key-value storage (AsyncStorage in the app, a Map in tests). */
export function createFavouritesStore(storage: KeyValueStorage) {
  return {
    load: async (): Promise<Collections> => parseCollections(await storage.getItem(FAVOURITES_KEY).catch(() => null)),
    save: async (c: Collections): Promise<void> => storage.setItem(FAVOURITES_KEY, JSON.stringify(c)).catch(() => undefined),
    toggle: async (collection: CollectionId, item: FavItem): Promise<Collections> => {
      const current = parseCollections(await storage.getItem(FAVOURITES_KEY).catch(() => null));
      const next = toggleInCollection(current, collection, item);
      await storage.setItem(FAVOURITES_KEY, JSON.stringify(next)).catch(() => undefined);
      return next;
    },
  };
}

/** Step navigation for Stations and Lectio: clamps at both ends, never wraps. */
export function stepTo(current: number, delta: number, total: number): number {
  return Math.min(total, Math.max(1, current + delta));
}
