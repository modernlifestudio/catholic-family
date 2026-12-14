import { CATEGORIES, PAGES, categoryOf } from '../colouring/pages';
import { FREE_QUIET_PAGES, dailyPick } from './premium';

/** The free Quiet Pages: the first pages in the order the list shows them. */
export const FREE_QUIET_IDS: ReadonlySet<string> = new Set(
  CATEGORIES.flatMap((category) => PAGES.filter((p) => categoryOf(p) === category)).slice(0, FREE_QUIET_PAGES).map((p) => p.id),
);

/** Build 22: one more colouring page free each day, chosen by date from the rest of the book. */
export function quietPageOfDay(date: string): string | null {
  const rest = PAGES.filter((p) => !FREE_QUIET_IDS.has(p.id)).map((p) => p.id);
  return dailyPick(rest, date, 7);
}

export function quietLocked(id: string, isPremium: boolean, date?: string | null): boolean {
  if (isPremium || FREE_QUIET_IDS.has(id)) return false;
  return !(date && quietPageOfDay(date) === id);
}
