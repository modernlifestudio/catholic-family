/**
 * Checks the generated catalog against the real library, not a fixture.
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildDayPlan } from '../src/logic/plan.ts';
import { preferAgeItems } from '../src/logic/age.ts';

const read = (name) => JSON.parse(readFileSync(new URL(`../src/generated/${name}`, import.meta.url), 'utf8'));

const calendar = read('calendar.json');
const prompts = read('prompts.json');
const virtues = read('virtues.json');
const formation = read('formation.json');
const stories = read('bible-stories.json');
const saints = read('saints.json');
const stats = read('stats.json');

function sourceFor(cycle) {
  const year = calendar.years.find((item) => item.meta.sundayCycle === cycle);
  if (!year) throw new Error(`missing cycle ${cycle}`);
  return {
    start: year.meta.start,
    end: year.meta.end,
    sundayCycle: year.meta.sundayCycle,
    yearLabel: year.meta.liturgicalYear,
    weekdayNote: year.meta.weekdayNote || year.meta.weekdayCycle,
    allYears: calendar.years.map((item) => ({
      cycle: item.meta.sundayCycle,
      start: item.meta.start,
      end: item.meta.end,
      label: item.meta.liturgicalYear,
    })),
    seasons: calendar.seasons.filter((season) => !season.ageGroup && season.yearCycle === cycle && season.startDate),
    dailyPlans: calendar.dailyPlans.filter((plan) => plan.yearCycle === cycle),
    prompts,
    virtues: virtues.definitions,
    virtueLessons: virtues.lessons,
    discussions: formation.discussions,
    quizzes: read('quizzes.json'),
    massCompanions: formation.massCompanions.filter((item) => item.yearCycle === cycle),
    sundays: year.sundays,
    majorFeasts: year.majorFeasts,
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
    printableWeeks: formation.printables.map((item) => ({
      weekNumber: item.weekNumber,
      id: item.id,
      ageGroup: item.ageGroup,
    })),
  };
}

const yearB = buildDayPlan('2026-11-29', '8-11', sourceFor('B'));
if (!yearB.inLibrary) throw new Error('Advent Sunday should be inside Year B');
if (yearB.virtue?.title !== 'Hope') throw new Error(`expected Hope, got ${yearB.virtue?.title}`);
if (yearB.prompt?.traditionalPrayer !== 'sign-of-cross') throw new Error('day 1 prompt missing');
if (!yearB.bibleStoryId?.includes('creation')) throw new Error('week 1 story missing');
if (yearB.mass?.sundayId !== 'advent-1-2026') throw new Error('Year B mass companion missing');
if (yearB.weekSaintId !== 'nicholas') throw new Error(`week saint ${yearB.weekSaintId}`);
if (yearB.printableId !== 'printable-hope-8-11') throw new Error(`age printable ${yearB.printableId}`);

const yearA = buildDayPlan('2026-10-25', '5-7', sourceFor('A'));
if (!yearA.inLibrary) throw new Error('25 Oct 2026 should be inside Year A');
if (yearA.sunday?.id !== 'ot-30-2026') throw new Error(`sunday ${yearA.sunday?.id}`);
if (!yearA.sunday?.readings?.gospel?.includes('Mt 22:34-40')) throw new Error(yearA.sunday?.readings?.gospel);
if (yearA.mass?.sundayId !== 'ot-30-2026' || yearA.mass?.ageGroup !== '5-7') throw new Error('Year A companion');
if (yearA.mass?.reviewStatus !== 'approved_draft') throw new Error('Year A companion must stay an approved draft');
if (!yearA.saintIds.includes('crispin-crispinian')) throw new Error('Crispin missing from roster day');

const young = buildDayPlan('2026-10-25', '2-4', sourceFor('A'));
const older = buildDayPlan('2026-10-25', '15-18', sourceFor('A'));
if (young.mass?.id === older.mass?.id) throw new Error('age bands must not share one Mass companion');
if (!young.mass?.body.includes('Ages 2–4') && !young.mass?.body.includes('ages 2-4') && !/For ages 2-4/.test(young.mass?.body ?? '')) {
  throw new Error('young companion missing age section');
}
if (!/15[-–]18/.test(older.mass?.body ?? '')) throw new Error('older companion missing age section');

const yearC = buildDayPlan('2027-11-28', '15-18', sourceFor('C'));
if (!yearC.inLibrary) throw new Error('Advent 2027 should be inside Year C');
if (!yearC.sunday?.readings?.gospel?.includes('Lk 21:25-28')) throw new Error(yearC.sunday?.readings?.gospel);
if (yearC.mass?.yearCycle !== 'C') throw new Error('Year C mass cycle');
if (yearC.virtue?.title !== 'Hope' || yearC.prompt?.dayIndex !== 1) throw new Error('Year C should restart the household cycle');

const week34 = buildDayPlan('2026-11-23', '5-7', sourceFor('A'));
if (!week34.inLibrary || week34.notice !== null) throw new Error('23 Nov 2026 is a 34th-week weekday inside Year A (the year runs to the Saturday before Advent)');
if (week34.daily?.yearCycle !== 'A') throw new Error('23 Nov 2026 should have its own Year A daily plan');
const gap = buildDayPlan('2028-12-03', '5-7', sourceFor('C'));
if (gap.inLibrary) throw new Error('3 Dec 2028 (Advent 2028) is past the end of Year C');
if (!gap.notice?.includes('outside every Sunday cycle')) throw new Error(gap.notice);

const forced = buildDayPlan('2026-10-25', '5-7', sourceFor('C'));
if (forced.inLibrary) throw new Error('a forced Year C must not pretend 25 Oct 2026 is inside it');
if (!forced.notice?.includes('cycle A')) throw new Error(forced.notice);

const before = buildDayPlan('2025-11-23', '5-7', sourceFor('A'));
if (before.inLibrary) throw new Error('before Advent 2025 should be outside');
if (before.season) throw new Error('outside dates must not invent a season');

const ages = ['2-4', '5-7', '8-11', '12-14', '15-18'];
for (const age of ages) {
  assert.equal(formation.printables.filter((p) => p.ageGroup === age && !p.yearCycle).length, 52, `shared printables ${age}`);
  assert.equal(formation.printables.filter((p) => p.ageGroup === age && p.yearCycle === 'C').length, 52, `Cycle C printables ${age}`);
  assert.equal(formation.printables.filter((p) => p.ageGroup === age && p.yearCycle === 'A').length, 52, `Cycle A printables ${age}`);
  assert.equal(stats.byAge.guides[age], 24, `guides ${age}`);
  assert.equal(stats.byAge.feastActivities[age], 30, `feasts ${age}`);
  assert.equal(stats.byAge.seasons[age], 6, `seasons ${age}`);
  assert.ok(stats.byAge.monthly[age] >= 36, `monthly ${age}`);
  for (const cycle of ['A', 'B', 'C']) {
    const count = formation.massCompanions.filter((item) => item.yearCycle === cycle && item.ageGroup === age).length;
    assert.ok(count >= (cycle === 'C' ? 53 : 52), `mass ${cycle} ${age} ${count}`);
  }
}

const guidesForChild = preferAgeItems(formation.guides, '2-4', 'age-matched', (guide) => String(guide.index));
if (guidesForChild.length !== 24) throw new Error(`expected 24 age guides, got ${guidesForChild.length}`);
if (guidesForChild.some((guide) => guide.ageGroup !== '2-4')) throw new Error('shared guide leaked into the age list');
const exam = guidesForChild.find((guide) => guide.index === 3);
const teen = formation.guides.find((guide) => guide.ageGroup === '15-18' && guide.index === 3);
if (!exam?.body.includes('Confession comes later')) throw new Error('young examination coaching');
if (!teen?.body.includes('seal')) throw new Error('older examination coaching');
if (exam.body === teen.body) throw new Error('guide ages must not be duplicates');

const hopeYoung = formation.printables.find((item) => item.ageGroup === '2-4' && item.theme === 'Hope');
const hopeTeen = formation.printables.find((item) => item.ageGroup === '15-18' && item.theme === 'Hope');
if (!hopeYoung?.body?.toLowerCase().includes('colour')) throw new Error('young printable should be a colouring pack');
if (!/journal/i.test(hopeTeen?.body || '')) throw new Error('teen printable should be a journal');
if (hopeYoung.body === hopeTeen.body) throw new Error('printable ages must differ');
const feastYoung = calendar.feastActivities.find((item) => item.ageGroup === '2-4' && item.feastId === 'therese');
const feastTeen = calendar.feastActivities.find((item) => item.ageGroup === '15-18' && item.feastId === 'therese');
if (!feastYoung || !feastTeen || feastYoung.body === feastTeen.body) throw new Error('feast ages must differ');
for (const age of ages) {
  const quizzes = read('quizzes.json').filter((quiz) => quiz.ageGroup === age && !quiz.yearCycle);
  assert.equal(quizzes.length, 104, `quizzes ${age}`);
  for (const cycle of ['A', 'C']) {
    const own = read('quizzes.json').filter((quiz) => quiz.ageGroup === age && quiz.yearCycle === cycle);
    assert.ok(own.every((quiz) => quiz.order >= 1 && quiz.order <= 52 && quiz.questions.length >= 5), `gospel quizzes ${cycle} ${age}`);
  }
}
const teenQuiz = read('quizzes.json').find((quiz) => quiz.ageGroup === '15-18' && /faith/i.test(quiz.theme));
const blob = JSON.stringify(teenQuiz?.questions || []);
if (/donut|coffee|joked/i.test(blob)) throw new Error('teen quiz still has joke choices');
const youngQuiz = read('quizzes.json').find((quiz) => quiz.ageGroup === '2-4' && quiz.theme === 'Sign of the Cross');
const olderQuiz = read('quizzes.json').find((quiz) => quiz.ageGroup === '15-18' && quiz.theme === 'Sign of the Cross');
const middleQuiz = read('quizzes.json').find((quiz) => quiz.ageGroup === '8-11' && quiz.theme === 'Sign of the Cross');
if (!youngQuiz || !olderQuiz || !middleQuiz) throw new Error('sign of the cross quiz missing');
if (youngQuiz.questions[0].prompt === olderQuiz.questions[0].prompt) throw new Error('teen quiz repeats the toddler prompt');
// Wave 1: the classroom framings ("A classmate says…", "Exam question on…") are banned; teens get direct questions.
if (/classmate|challenged on|Exam question|Worksheet on|Study note/i.test(olderQuiz.questions.map((question) => question.prompt).join(' '))) {
  throw new Error('teen quiz still uses a banned template');
}
if (!middleQuiz.puzzle) throw new Error('ages 8–11 should keep a puzzle');
if (olderQuiz.puzzle) throw new Error('ages 15–18 should not unscramble as the main quiz');

const palm = calendar.years.find((year) => year.meta.sundayCycle === 'A').sundays.find((sunday) => sunday.id === 'palm-sunday-2026');
if (palm?.readings?.procession !== 'Mt 21:1-11') throw new Error(`palm procession ${palm?.readings?.procession}`);

console.log('smoke ok', {
  yearA: yearA.mass?.sundayId,
  yearC: yearC.sunday?.readings?.gospel,
  counts: stats.counts,
});
