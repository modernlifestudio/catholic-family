import { AGE_BANDS, type AgeBand } from '../content/types';

export const AGE_LABELS: Record<AgeBand, string> = {
  '2-4': 'Ages 2–4',
  '5-7': 'Ages 5–7',
  '8-11': 'Ages 8–11',
  '12-14': 'Ages 12–14',
  '15-18': 'Ages 15–18',
};

export function isAgeBand(value: string): value is AgeBand {
  return (AGE_BANDS as readonly string[]).includes(value);
}

export function bandRank(band: AgeBand): number {
  return AGE_BANDS.indexOf(band);
}

export function youngestBand(bands: AgeBand[]): AgeBand {
  if (!bands.length) return '5-7';
  return [...bands].sort((a, b) => bandRank(a) - bandRank(b))[0];
}

export function itemMatchesAge(
  item: { ageGroup?: string | null; ages?: string[] | null },
  band: AgeBand,
  access: 'age-matched' | 'all-ages',
): boolean {
  if (access === 'all-ages') return true;
  if (item.ageGroup && item.ageGroup !== 'master' && item.ageGroup !== 'shared' && item.ageGroup !== band) {
    return false;
  }
  if (item.ages && item.ages.length > 0 && !item.ages.includes(band) && !item.ages.includes('shared')) {
    return false;
  }
  return true;
}

export function preferAgeItems<T extends { ageGroup?: string | null; ages?: string[] | null }>(
  items: T[],
  band: AgeBand,
  access: 'age-matched' | 'all-ages',
  key: (item: T) => string,
): T[] {
  const matched = items.filter((item) => itemMatchesAge(item, band, access));
  if (access === 'all-ages') return matched;
  const specific = new Set(matched.filter((item) => item.ageGroup === band).map(key));
  return matched.filter((item) => item.ageGroup === band || !specific.has(key(item)));
}
