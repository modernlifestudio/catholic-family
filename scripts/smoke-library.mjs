/**
 * Checks the generated catalog against the real library, not a fixture.
 */
import { readFileSync } from 'node:fs';
import { buildDayPlan } from '../src/logic/plan.ts';

const read = (name) => JSON.parse(readFileSync(new URL(`../src/generated/${name}`, import.meta.url), 'utf8'));

const calendar = read('calendar.json');
const prompts = read('prompts.json');
const virtues = read('virtues.json');
const formation = read('formation.json');
const stories = read('bible-stories.json');
const saints = read('saints.json');
const stats = read('stats.json');

const source = {
  start: calendar.meta.start,
  end: calendar.meta.end,
  sundayCycle: calendar.meta.sundayCycle,
  seasons: calendar.seasons,
  dailyPlans: calendar.dailyPlans,
  prompts,
  virtues: virtues.definitions,
  virtueLessons: virtues.lessons,
  discussions: formation.discussions,
  quizzes: read('quizzes.json'),
  massCompanions: formation.massCompanions,
  sundays: calendar.sundays,
  majorFeasts: calendar.majorFeasts,
  feastActivities: calendar.feastActivities,
  saints: saints.map((saint) => ({
    id: saint.id,
    feastDate: saint.feastDate,
    priority: saint.priority,
    name: saint.name,
  })),
  saintWeeks: saints
    .filter((saint) => saint.master?.weekNumber)
    .map((saint) => ({ id: saint.id, weekNumber: saint.master.weekNumber })),
  bibleWeekIds: stories
    .filter((story) => story.kind === 'bible-story')
    .map((story) => ({ ageGroup: story.ageGroup, weekNumber: story.weekNumber, id: story.id })),
  printableWeeks: formation.printables.map((item) => ({ weekNumber: item.weekNumber, id: item.id })),
};

const plan = buildDayPlan('2026-11-29', '8-11', source);
if (!plan.inLibrary) throw new Error('Advent Sunday should be inside the library');
if (plan.virtue?.title !== 'Hope') throw new Error(`expected Hope, got ${plan.virtue?.title}`);
if (plan.prompt?.traditionalPrayer !== 'sign-of-cross') throw new Error('day 1 prompt missing');
if (!plan.bibleStoryId?.includes('creation')) throw new Error('week 1 story missing');
if (plan.mass?.sundayId !== 'advent-1-2026') throw new Error('mass companion missing');
if (plan.weekSaintId !== 'nicholas') throw new Error(`week saint ${plan.weekSaintId}`);

const october = buildDayPlan('2026-10-25', '5-7', source);
if (october.inLibrary) throw new Error('25 Oct 2026 is before the included year');
if (!october.saintIds.includes('crispin-crispinian')) throw new Error('Crispin missing from roster day');
if (october.season) throw new Error('outside dates must not invent a season');

const required = ['bibleStories', 'saints', 'prayers', 'quizzes', 'printables', 'guides', 'dailyPlans', 'seasons'];
for (const key of required) {
  if (!stats.counts[key]) throw new Error(`empty category ${key}`);
}

console.log('smoke ok', {
  weekSaint: plan.weekSaintId,
  octoberSaint: october.saintIds[0],
  counts: stats.counts,
});
