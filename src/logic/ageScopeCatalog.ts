import {
  getBibleStory,
  getDiscussion,
  getFeastActivity,
  getGuide,
  getMass,
  getMonthly,
  getPrayer,
  getPrintable,
  getQuiz,
  getSaint,
  getSeason,
} from '../content/catalog';
import { prayerBookMeta } from '../prayerbook/library';
import type { ItemRoute, ScopeItem } from './ageScope';

function pick(item: unknown): ScopeItem | null {
  if (!item || typeof item !== 'object') return null;
  const value = item as { ageGroup?: unknown; ages?: unknown; a?: unknown };
  return {
    ageGroup: typeof value.ageGroup === 'string' ? value.ageGroup : null,
    ages: Array.isArray(value.ages) ? (value.ages as string[]) : Array.isArray(value.a) ? (value.a as string[]) : null,
  };
}

/** Looks up the age data of the item a detail route shows. */
export function scopeItemFor(route: ItemRoute, id: string): ScopeItem | null {
  switch (route) {
    case 'gospel':
      return pick(getMass(id));
    case 'guide':
      return pick(getGuide(id));
    case 'feast':
      return pick(getFeastActivity(id));
    case 'monthly':
      return pick(getMonthly(id));
    case 'discussion':
      return pick(getDiscussion(id));
    case 'prayer':
      return pick(getPrayer(id));
    case 'quiz':
      return pick(getQuiz(id));
    case 'story':
      return pick(getBibleStory(id));
    case 'printable':
      return pick(getPrintable(id));
    case 'programme':
      return pick(getSeason(id));
    case 'saint':
      return pick(getSaint(id));
    case 'prayer-book':
      return pick(prayerBookMeta().prayers.find((p) => p.id === id) ?? null);
    default:
      return null;
  }
}
