import { CATEGORIES, PAGES, categoryOf } from '../colouring/pages';
import { FREE_QUIET_PAGES } from './premium';

/** The free Quiet Pages: the first pages in the order the list shows them. */
export const FREE_QUIET_IDS: ReadonlySet<string> = new Set(
  CATEGORIES.flatMap((category) => PAGES.filter((p) => categoryOf(p) === category)).slice(0, FREE_QUIET_PAGES).map((p) => p.id),
);

export function quietLocked(id: string, isPremium: boolean): boolean {
  return !isPremium && !FREE_QUIET_IDS.has(id);
}
