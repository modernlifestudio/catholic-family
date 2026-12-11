export type Devotion = {
  id: string;
  kind: string;
  title: string;
  source?: string | null;
  note?: string | null;
  sections: { heading?: string | null; paragraphs: string[] }[];
};

let cache: Devotion[] | null = null;

/** Litanies, the Stations, 7 novenas and 9 saints, loaded on first use. */
export function devotions(): Devotion[] {
  if (!cache) {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const raw = require('../generated/devotions.json') as Devotion[] | { items?: Devotion[]; devotions?: Devotion[] };
    cache = Array.isArray(raw) ? raw : raw.items ?? raw.devotions ?? [];
  }
  return cache;
}

export function devotionById(id: string): Devotion | null {
  return devotions().find((d) => d.id === id) ?? null;
}

export function devotionGroups(): { title: string; items: Devotion[] }[] {
  const all = devotions();
  return [
    { title: 'Novenas', items: all.filter((d) => d.id.includes('novena')) },
    { title: 'Saints', items: all.filter((d) => d.id.startsWith('saint-')) },
    { title: 'Litanies and the Stations', items: all.filter((d) => d.id.includes('litany') || d.id.includes('stations')) },
  ].filter((g) => g.items.length > 0);
}
