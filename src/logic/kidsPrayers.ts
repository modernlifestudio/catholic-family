import { prayers } from '../content/catalog';
import type { AgeBand } from '../content/types';
import { itemMatchesAge } from './age';

/** Build 19 Kids Prayers: today's prayer first, then only the prayers written for this age. */
export function kidsPrayersFor(band: AgeBand, todayId: string) {
  const list = prayers.filter((p) => itemMatchesAge({ ages: p.ages }, band, 'age-matched'));
  const today = list.find((p) => p.id === todayId);
  return today ? [today, ...list.filter((p) => p.id !== todayId)] : list;
}
