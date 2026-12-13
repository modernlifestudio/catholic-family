export const FREE_PRAYER_IDS = new Set([
  'sign-of-cross',
  'our-father',
  'hail-mary',
  'glory-be',
  'grace-before-meals',
  'grace-after-meals',
  'guardian-angel',
  'act-of-contrition-simple',
]);

import type { AgeBand } from '../content/types';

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

export function storyLocked(weekNumber: number | null, isPremium: boolean, isToday = false): boolean {
  if (isPremium || isToday) return false;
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

export function quizLocked(order: number, isPremium: boolean): boolean {
  if (isPremium) return false;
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
  { area: 'Daily prayer', free: 'Today’s prayer every day, plus 8 essential prayers', premium: 'Every family prayer and the full 729-prayer book' },
  { area: 'Saints', free: 'Saint of the Day, every day', premium: 'All 436 saints, told for each age' },
  { area: 'Bible stories', free: '3 stories for each age, plus today’s story', premium: 'All 156 stories for each age' },
  { area: 'Games', free: '1 game for each age and the first quiz', premium: 'Every game, every quiz and 100 colouring pages' },
  { area: 'Family year', free: 'Today’s plan and this Sunday’s Mass', premium: 'Every day of the liturgical year, every Sunday and season' },
  { area: 'Children', free: '1 child profile', premium: 'Every child in your family' },
];

export function virtueLocked(weekNumber: number | null, isPremium: boolean): boolean {
  return storyLocked(weekNumber, isPremium);
}

export function gameLocked(kind: string, isPremium: boolean, band?: AgeBand): boolean {
  if (isPremium) return false;
  if (band) return FREE_GAME_BY_BAND[band] !== kind;
  return !FREE_GAME_KINDS.has(kind);
}

export function isSafetyRoute(path: string): boolean {
  return SAFETY_PREFIXES.some((prefix) => path === prefix || path.startsWith(`${prefix}/`));
}
