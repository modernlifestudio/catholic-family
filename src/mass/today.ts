import { celebrationsOn, nextSunday, seasonOn, sundayCycle, type Celebration } from '../calendar/litCal';
import { calendarMeta, regionDays } from '../calendar/load';
import type { MassDay } from './outline';

/** The Mass a family is following: today if it is Sunday or a solemnity, otherwise the coming Sunday. */
export function massForDate(today: string, region = 'general'): { date: string; day: MassDay; cycle: 'A' | 'B' | 'C'; main: Celebration | null } {
  const meta = calendarMeta();
  const general = regionDays('general') ?? {};
  const regional = region === 'general' ? null : regionDays(region);
  const todays = celebrationsOn(today, meta, general, regional);
  const date = todays.some((c) => c.rank === 'solemnity') ? today : nextSunday(today);
  const list = date === today ? todays : celebrationsOn(date, meta, general, regional);
  const main = list[0] ?? null;
  const sunday = new Date(date + 'T00:00:00Z').getUTCDay() === 0;
  return { date, day: { sunday, rank: main?.rank ?? (sunday ? 'sunday' : 'weekday'), season: seasonOn(date) }, cycle: sundayCycle(date), main };
}
