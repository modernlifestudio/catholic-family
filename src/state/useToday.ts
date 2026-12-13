import { useMemo } from 'react';
import { getPrayer, planSource, resolveCycle, saints } from '../content/catalog';
import type { AgeBand } from '../content/types';
import { itemMatchesAge } from '../logic/age';
import { localIso } from '../logic/dates';
import { familyYear } from '../logic/family';
import { buildDayPlan } from '../logic/plan';
import { massForDate } from '../mass/today';
import { useFamily } from './FamilyContext';

/** Today's prayer for this age, never one tagged for another age group. */
export function todaysPrayerFor(promptPrayerId: string | null | undefined, band: AgeBand) {
  const prayer = promptPrayerId ? getPrayer(promptPrayerId) : null;
  if (prayer && itemMatchesAge({ ages: prayer.ages }, band, 'age-matched')) return prayer;
  return getPrayer('sign-of-cross');
}

/** Saint of the day with a profile written for this age. */
export function saintOfDayFor(date: string, band: AgeBand) {
  const md = date.slice(5, 10);
  return saints.find((s) => s.feastDate === md && s.profiles[band]?.body) ?? saints.find((s) => s.feastDate === md) ?? null;
}

/** Build 19: what is free today (prayer, story, saint and this Sunday's Mass), for every screen. */
export function useToday() {
  const { family, ageBand } = useFamily();
  const date = family?.previewDate ?? localIso();
  const cycle = resolveCycle(family ? familyYear(family) : 'auto', date);
  return useMemo(() => {
    const plan = buildDayPlan(date, ageBand, planSource(cycle));
    const prayer = todaysPrayerFor(plan.prompt?.traditionalPrayer, ageBand);
    const saint = saintOfDayFor(date, ageBand);
    const mass = massForDate(date);
    return { date, plan, prayer, prayerId: prayer?.id ?? 'sign-of-cross', storyId: plan.bibleStoryId ?? null, saint, mass, sundayDate: mass.date };
  }, [date, ageBand, cycle]);
}
