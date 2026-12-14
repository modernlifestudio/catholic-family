import { addDays, daysBetween } from './dates';
import { adventStart, ashWednesday } from '../features/logic';

/**
 * Build 22 paywall moments, kept pure so tests can walk every rule.
 * None of these ever shows to Premium, inside a child's activity, or on a child's own screens.
 */

export type SeasonTeaser = { season: 'advent' | 'lent'; startsOn: string; daysToGo: number; title: string; body: string; action: string };

/** In the 7 days before Ash Wednesday or the First Sunday of Advent, a free family sees one gentle banner. */
export function seasonTeaser(date: string, isPremium: boolean): SeasonTeaser | null {
  if (isPremium) return null;
  const year = Number(date.slice(0, 4));
  const candidates: { season: 'advent' | 'lent'; startsOn: string }[] = [
    { season: 'lent', startsOn: ashWednesday(year) },
    { season: 'lent', startsOn: ashWednesday(year + 1) },
    { season: 'advent', startsOn: adventStart(year) },
  ];
  for (const c of candidates) {
    const daysToGo = daysBetween(date, c.startsOn);
    if (daysToGo >= 1 && daysToGo <= 7) {
      const name = c.season === 'lent' ? 'Lent' : 'Advent';
      const when = daysToGo === 1 ? 'tomorrow' : 'in ' + daysToGo + ' days';
      return {
        season: c.season,
        startsOn: c.startsOn,
        daysToGo,
        title: name + ' starts ' + when,
        body: c.season === 'lent'
          ? 'Every day of Lent for your family in one place: a card for the table, the Sunday Gospel for your child’s age and the Stations of the Cross.'
          : 'Every day of Advent for your family in one place: a card for the table, the Sunday Gospel for your child’s age and the saints of December.',
        action: 'See Premium',
      };
    }
  }
  return null;
}

/** Saturday and Sunday: the "Plan next week" card in Parents Space for free families. */
export function weekAheadDue(date: string, isPremium: boolean): boolean {
  if (isPremium) return false;
  const day = new Date(date.slice(0, 10) + 'T12:00:00Z').getUTCDay();
  return day === 6 || day === 0;
}

/** The Monday after a weekend date (the first day of "next week"). */
export function nextMonday(date: string): string {
  const day = new Date(date.slice(0, 10) + 'T12:00:00Z').getUTCDay();
  const ahead = day === 0 ? 1 : 8 - day;
  return addDays(date, ahead);
}

export const FIRST_WIN_COPY = {
  title: 'A lovely start today',
  body: 'Tomorrow’s story and saint are ready. Premium lets you read ahead, any time, and opens the whole Church year.',
  action: 'See what Premium opens',
  dismiss: 'Not now',
};

export const TOMORROW_LABEL = 'Tomorrow';

/** Kid screens never sell: a grown-up opens Premium from Parents Space. */
export const ASK_GROWN_UP = {
  label: 'Ask a grown-up',
  heading: (what: string) => what + ' is part of Premium',
  body: 'A grown-up can open it for you in Parents Space.',
  free: 'Today’s prayer, story, saint and game are always free.',
  parentLink: 'For grown-ups',
};
