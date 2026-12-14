import { getBibleStory, quizzes } from '../content/catalog';
import type { AgeBand } from '../content/types';
import { itemMatchesAge } from './age';
import { dailyPick } from './premium';

/** Build 22: today's free quiz for an age group (one a day, the same for every family on that date). */
export function quizOfDayId(band: AgeBand, date: string): string | null {
  const pool = quizzes.filter((quiz) => itemMatchesAge({ ageGroup: quiz.ageGroup }, band, 'age-matched')).map((quiz) => quiz.id);
  return dailyPick(pool, date, 11);
}

/** The liturgical week of today's story, so this week's stories open free. */
export function storyWeekOf(storyId: string | null | undefined): number | null {
  if (!storyId) return null;
  return getBibleStory(storyId)?.weekNumber ?? null;
}
