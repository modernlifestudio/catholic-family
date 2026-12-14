import { bookPrayerLocked, bookPrayersFor, prayerBookMeta } from './library';

/** Test-only: how many prayer-book prayers are locked on free and on Premium. */
function count() {
  const meta = prayerBookMeta();
  let lockedFree = 0;
  let lockedPremium = 0;
  let total = 0;
  meta.chapters.forEach((_, index) => {
    for (const p of bookPrayersFor(index, '8-11', true)) {
      total++;
      if (bookPrayerLocked(p, false)) lockedFree++;
      if (bookPrayerLocked(p, true)) lockedPremium++;
    }
  });
  return { lockedFree, lockedPremium, total };
}
export const PRAYER_BOOK = count();
