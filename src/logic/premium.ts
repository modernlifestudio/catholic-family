/**
 * Build 22: every one of the 28 core prayers is free (a Catholic family should never meet a locked Creed).
 * Premium keeps the 729-prayer book, the age-matched prompts, novenas and devotions.
 */
export const FREE_PRAYER_IDS = new Set([
  'sign-of-cross', 'our-father', 'hail-mary', 'glory-be', 'apostles-creed', 'nicene-creed',
  'act-of-contrition', 'act-of-contrition-simple', 'guardian-angel', 'angelus', 'regina-caeli', 'memorare',
  'hail-holy-queen', 'st-michael', 'morning-offering', 'grace-before-meals', 'grace-after-meals', 'act-of-faith',
  'act-of-hope', 'act-of-love', 'come-holy-spirit', 'jesus-prayer', 'fatima-decade', 'divine-mercy',
  'soul-of-christ', 'prayer-before-crucifix', 'st-joseph', 'rosary-howto',
]);

import type { AgeBand } from '../content/types';
import { gameLineup } from './lineup';

/** Build 19: one free game per age group, so every family can feel how the games work. */
export const FREE_GAME_BY_BAND: Record<AgeBand, string> = {
  '2-4': 'match',
  '5-7': 'match',
  '8-11': 'memory',
  '12-14': 'virtue',
  '15-18': 'reflection',
};
/** Kept for older imports: the set of game kinds that are free for at least one age. */
export const FREE_GAME_KINDS = new Set(Object.values(FREE_GAME_BY_BAND));
/** Free Bible stories per age group in the current year (weeks 1 to 3), plus today's story. */
export const FREE_STORY_WEEKS = 3;
export const FREE_QUIZ_ORDER = 1;
export const FREE_GUIDES = 3;
export const FREE_QUIET_PAGES = 2;
export const FREE_CHILDREN = 1;

/** Screens that open only with Premium. Settings, privacy, reminders and Restore are never here. */
export const PRO_ROUTES = [
  '/novenas',
  '/stations',
  '/sparring',
  '/compass',
  '/big-questions',
  '/lectio',
  '/picture-play',
  '/i-spy-mass',
  '/quiet-room',
  '/sacrament-prep',
  '/parent-coach',
  '/faith-plan',
  '/season-printables',
  '/devotions',
] as const;

/** Build 19: every seasonal programme is part of Premium (today's plan stays free all year). */
export const FREE_SEASON_IDS = new Set<string>();

const SAFETY_PREFIXES = [
  '/settings',
  '/privacy',
  '/notifications',
  '/paywall',
  '/subscription',
  '/welcome',
  '/sign-in',
  '/onboarding',
];

/**
 * Build 22: free stories are the 3 starter weeks, today's story, and this week's stories (rolling with the
 * liturgical week, so they are always in season).
 */
export function storyLocked(weekNumber: number | null, isPremium: boolean, isToday = false, currentWeek: number | null = null): boolean {
  if (isPremium || isToday) return false;
  if (currentWeek != null && weekNumber != null && weekNumber === currentWeek) return false;
  return (weekNumber ?? 99) > FREE_STORY_WEEKS;
}

export function saintBodyLocked(input: {
  weekNumber: number | null;
  isSaintOfDay: boolean;
  isPremium: boolean;
}): boolean {
  if (input.isPremium || input.isSaintOfDay) return false;
  return (input.weekNumber ?? 99) > 2;
}

export function prayerLocked(id: string, isPremium: boolean, todayId?: string | null): boolean {
  if (isPremium) return false;
  if (todayId && id === todayId) return false;
  return !FREE_PRAYER_IDS.has(id);
}

/** Build 22: the first quiz plus today's quiz (one fresh quiz a day, chosen by date) are free. */
export function quizLocked(order: number, isPremium: boolean, isTodaysQuiz = false): boolean {
  if (isPremium || isTodaysQuiz) return false;
  return order > FREE_QUIZ_ORDER;
}

export function printableLocked(weekNumber: number | null, isPremium: boolean): boolean {
  if (isPremium) return false;
  return (weekNumber ?? 99) > 1;
}

export function guideLocked(index: number, isPremium: boolean): boolean {
  if (isPremium) return false;
  return index > FREE_GUIDES;
}

export function packOpensSeason(packId: string, seasonId: string): boolean {
  if (packId === 'pack_advent' || packId === 'pack_advent_2026') return /advent/i.test(seasonId);
  if (packId === 'pack_lent') return /lent/i.test(seasonId);
  if (packId === 'pack_easter') return /easter/i.test(seasonId);
  return false;
}

export function seasonLocked(id: string, isPremium: boolean, ownedPacks: string[] = []): boolean {
  if (isPremium) return false;
  if (ownedPacks.some((packId) => packOpensSeason(packId, id))) return false;
  return !FREE_SEASON_IDS.has(id);
}

/** This month's family focus is free; every other month is Premium. */
export function monthlyLocked(year: number, month: number, isPremium: boolean, today = new Date().toISOString().slice(0, 10)): boolean {
  if (isPremium) return false;
  return !(Number(today.slice(0, 4)) === year && Number(today.slice(5, 7)) === month);
}

/** This coming Sunday's Mass companion is free; the other Sundays are Premium. */
export function massLocked(input: {
  season: string;
  sundayId: string;
  freeSundayId?: string | null;
  date?: string | null;
  freeDate?: string | null;
  isPremium: boolean;
}): boolean {
  if (input.isPremium) return false;
  if (input.freeSundayId && input.sundayId === input.freeSundayId) return false;
  if (input.freeDate && input.date && input.date === input.freeDate) return false;
  return true;
}

/** Today's family plan is free every day; other days of the liturgical year are Premium. */
export function planDayLocked(date: string, today: string, isPremium: boolean): boolean {
  if (isPremium) return false;
  return date !== today;
}

export function quietPageLocked(index: number, isPremium: boolean): boolean {
  if (isPremium) return false;
  return index >= FREE_QUIET_PAGES;
}

/** The first child profile is free; more children come with Premium. */
export function childLocked(index: number, isPremium: boolean): boolean {
  if (isPremium) return false;
  return index >= FREE_CHILDREN;
}

export function canAddChild(count: number, isPremium: boolean): boolean {
  return isPremium || count < FREE_CHILDREN;
}

export function proRouteLocked(path: string, isPremium: boolean): boolean {
  if (isPremium) return false;
  if (isSafetyRoute(path)) return false;
  return PRO_ROUTES.some((prefix) => path === prefix || path.startsWith(prefix + '/'));
}

/** The exact free and Premium boundary, shown on the Premium page and checked by tests. */
export const FREE_VS_PREMIUM: { area: string; free: string; premium: string }[] = [
  { area: 'Family year', free: 'Today’s plan, this Sunday’s Mass and today’s Advent or Lent card', premium: 'Every Sunday’s Mass for your child’s age, every day of the Church year and every season' },
  { area: 'Bible stories', free: 'Today’s story, this week’s stories and 3 starter stories', premium: 'All 156 stories for your child’s age, and for every age as they grow' },
  { area: 'Saints', free: 'Saint of the Day, every day', premium: 'All 436 saints, told for your child’s age' },
  { area: 'Prayer', free: 'All 28 core prayers and today’s prayer', premium: 'The full 729-prayer book, novenas and devotions' },
  { area: 'Games', free: 'Today’s game, today’s quiz, today’s colouring page and one try of each extra', premium: 'Every game, every quiz, all 100 colouring pages, no limits' },
  { area: 'Parents', free: '3 parent guides', premium: 'Every guide and printable, the week ahead and the family faith plan' },
  { area: 'Children', free: '1 child profile', premium: 'Every child in your family, if you have more than one' },
];

export function virtueLocked(weekNumber: number | null, isPremium: boolean): boolean {
  return storyLocked(weekNumber, isPremium);
}

/** Day number since 1 Jan 1970 for an ISO date (YYYY-MM-DD), for picking one free item a day. */
export function dayNumber(date: string): number {
  return Math.floor(Date.parse(date.slice(0, 10) + 'T12:00:00Z') / 86400000);
}

/** One item a day from a list, the same for every family on that date. */
export function dailyPick<T>(items: readonly T[], date: string, salt = 0): T | null {
  if (!items.length) return null;
  const n = dayNumber(date) + salt;
  return items[((n % items.length) + items.length) % items.length];
}

/** Build 22: today's free game for an age group, rotating through the age's other games (never colouring). */
export function gameOfDay(band: AgeBand, date: string): string | null {
  const pool = gameLineup(band).map((g) => g.kind).filter((kind) => kind !== 'colouring' && kind !== FREE_GAME_BY_BAND[band]);
  return dailyPick(pool, date, 3);
}

/** Free: the age's own free game and today's game. Pass the date so today's game opens. */
export function gameLocked(kind: string, isPremium: boolean, band?: AgeBand, date?: string | null): boolean {
  if (isPremium) return false;
  if (band) {
    if (FREE_GAME_BY_BAND[band] === kind) return false;
    if (date && gameOfDay(band, date) === kind) return false;
    return true;
  }
  return !FREE_GAME_KINDS.has(kind);
}

/**
 * Build 22: the age-specific extras a child can try once for free (one full session), then Premium.
 * Parent tools (novenas, sacrament prep, coach, faith plan, printables, devotions) stay Premium.
 */
export const TASTE_ROUTES = ['/i-spy-mass', '/picture-play', '/stations', '/big-questions', '/sparring', '/compass', '/lectio', '/quiet-room'] as const;

export function tasteRouteFor(path: string): string | null {
  return TASTE_ROUTES.find((prefix) => path === prefix || path.startsWith(prefix + '/')) ?? null;
}

/** True when this locked extra still has its one free try. */
export function tasteAvailable(path: string, tasted: readonly string[] | undefined): boolean {
  const route = tasteRouteFor(path);
  return !!route && !(tasted ?? []).includes(route);
}

/** Locked unless Premium, a safety route, or a free try that has not been used yet. */
export function extraLocked(path: string, isPremium: boolean, tasted: readonly string[] | undefined): boolean {
  return proRouteLocked(path, isPremium) && !tasteAvailable(path, tasted);
}

export function isSafetyRoute(path: string): boolean {
  return SAFETY_PREFIXES.some((prefix) => path === prefix || path.startsWith(`${prefix}/`));
}
