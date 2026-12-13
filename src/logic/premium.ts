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

export const FREE_GAME_KINDS = new Set([
  'who-am-i',
  'memory',
  'order',
  'match',
  'bible',
  'puzzle',
  'colouring',
  'citation',
  'mass-prep',
  'journal',
  'reflection',
  'virtue',
]);

export const FREE_SEASON_IDS = new Set(['season-advent', 'season-lent']);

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

export function storyLocked(weekNumber: number | null, isPremium: boolean): boolean {
  if (isPremium) return false;
  return (weekNumber ?? 99) > 4;
}

export function saintBodyLocked(input: {
  weekNumber: number | null;
  isSaintOfDay: boolean;
  isPremium: boolean;
}): boolean {
  if (input.isPremium || input.isSaintOfDay) return false;
  return (input.weekNumber ?? 99) > 2;
}

export function prayerLocked(id: string, isPremium: boolean): boolean {
  if (isPremium) return false;
  return !FREE_PRAYER_IDS.has(id);
}

export function quizLocked(order: number, isPremium: boolean): boolean {
  if (isPremium) return false;
  return order > 2;
}

export function printableLocked(weekNumber: number | null, isPremium: boolean): boolean {
  if (isPremium) return false;
  return (weekNumber ?? 99) > 1;
}

export function guideLocked(index: number, isPremium: boolean): boolean {
  if (isPremium) return false;
  return index > 4;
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
  if (FREE_SEASON_IDS.has(id)) return false;
  // The general Advent and Lent programmes are free samples. Everything else comes with the one subscription (no separate packs).
  return !/^season-(advent|lent)(-[abc])?$/.test(id);
}

export function monthlyLocked(year: number, month: number, isPremium: boolean): boolean {
  if (isPremium) return false;
  if (year === 2026 && month === 12) return false;
  if (year === 2027 && (month === 2 || month === 3)) return false;
  return true;
}

export function massLocked(input: {
  season: string;
  sundayId: string;
  freeSundayId?: string | null;
  isPremium: boolean;
}): boolean {
  if (input.isPremium) return false;
  if (input.freeSundayId && input.sundayId === input.freeSundayId) return false;
  return input.season !== 'Advent';
}

export function virtueLocked(weekNumber: number | null, isPremium: boolean): boolean {
  return storyLocked(weekNumber, isPremium);
}

export function gameLocked(kind: string, isPremium: boolean): boolean {
  if (isPremium) return false;
  return !FREE_GAME_KINDS.has(kind);
}

export function isSafetyRoute(path: string): boolean {
  return SAFETY_PREFIXES.some((prefix) => path === prefix || path.startsWith(`${prefix}/`));
}
