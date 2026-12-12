import bibleStoriesJson from '../generated/bible-stories.json';
import calendarJson from '../generated/calendar.json';
import formationJson from '../generated/formation.json';
import prayersJson from '../generated/prayers.json';
import promptsJson from '../generated/prompts.json';
import quizzesJson from '../generated/quizzes.json';
import saintsJson from '../generated/saints.json';
import statsJson from '../generated/stats.json';
import virtuesJson from '../generated/virtues.json';
import familyActionsJson from '../generated/family-actions.json';
import type {
  BibleStory,
  CalendarMeta,
  ContentStats,
  DailyPlan,
  LiturgicalYearFile,
  Discussion,
  FeastActivity,
  MajorFeast,
  MassCompanion,
  MonthlyChallenge,
  ParentGuide,
  Prayer,
  PrayerPrompt,
  Printable,
  Quiz,
  Saint,
  Season,
  SundayCelebration,
  VirtueDefinition,
  VirtueLesson,
} from './types';
import type { SearchDoc } from '../logic/search';
import { stripMarkup } from '../logic/text';
import type { PlanSource } from '../logic/plan';
import type { LectionaryYear } from '../logic/family';

export const bibleStories = bibleStoriesJson as BibleStory[];
export const saints = saintsJson as Saint[];
export const virtueDefinitions = (virtuesJson as { definitions: VirtueDefinition[] }).definitions;
export const virtueLessons = (virtuesJson as { lessons: VirtueLesson[] }).lessons;
export const prayers = (prayersJson as { prayers: Prayer[]; note: string; sources: string[] }).prayers;
export const prayerLibraryNote = (prayersJson as { note: string }).note;
export const prompts = promptsJson as PrayerPrompt[];
export const quizzes = quizzesJson as Quiz[];
export const calendarMeta = (calendarJson as unknown as { meta: CalendarMeta }).meta;
export const liturgicalYears = ((calendarJson as unknown as { years?: LiturgicalYearFile[] }).years ?? [
  {
    meta: (calendarJson as unknown as { meta: CalendarMeta }).meta,
    sundays: (calendarJson as unknown as { sundays: SundayCelebration[] }).sundays,
    majorFeasts: (calendarJson as unknown as { majorFeasts: MajorFeast[] }).majorFeasts,
  },
]) as LiturgicalYearFile[];
export const sundays = liturgicalYears.flatMap((year) => year.sundays);
export const majorFeasts = liturgicalYears.flatMap((year) => year.majorFeasts);
export const seasons = (calendarJson as { seasons: Season[] }).seasons;
export const feastActivities = (calendarJson as { feastActivities: FeastActivity[] }).feastActivities;
export const dailyPlans = (calendarJson as { dailyPlans: DailyPlan[] }).dailyPlans;
export const massCompanions = (formationJson as { massCompanions: MassCompanion[] }).massCompanions;
export const discussions = (formationJson as { discussions: Discussion[] }).discussions;
export const printables = (formationJson as { printables: Printable[] }).printables;
export const guides = (formationJson as { guides: ParentGuide[] }).guides;
export const monthlyChallenges = (formationJson as { monthly: MonthlyChallenge[] }).monthly;
export const contentStats = statsJson as ContentStats;
export const familyActions = (familyActionsJson as { weeks: { week: number; actions: Record<string, string> }[] }).weeks;

const bibleById = new Map(bibleStories.map((story) => [story.id, story]));
const saintById = new Map(saints.map((saint) => [saint.id, saint]));
const prayerById = new Map(prayers.map((prayer) => [prayer.id, prayer]));
const quizById = new Map(quizzes.map((quiz) => [quiz.id, quiz]));
const guideById = new Map(guides.map((guide) => [guide.id, guide]));
const printableById = new Map(printables.map((item) => [item.id, item]));
const seasonById = new Map(seasons.map((season) => [season.id, season]));
const feastById = new Map(feastActivities.map((feast) => [feast.id, feast]));
const discussionById = new Map(discussions.map((item) => [item.id, item]));
const virtueLessonById = new Map(virtueLessons.map((item) => [item.id, item]));
const massById = new Map(massCompanions.map((item) => [item.id, item]));
const monthlyById = new Map(monthlyChallenges.map((item) => [item.id, item]));

export const getBibleStory = (id: string) => bibleById.get(id) ?? null;
export const getSaint = (id: string) => saintById.get(id) ?? null;
export const getPrayer = (id: string) => prayerById.get(id) ?? null;
export const getQuiz = (id: string) => quizById.get(id) ?? null;
export const getGuide = (id: string) => guideById.get(id) ?? null;
export const getPrintable = (id: string) => printableById.get(id) ?? null;
export const getSeason = (id: string) => seasonById.get(id) ?? null;
export const getFeastActivity = (id: string) => feastById.get(id) ?? null;
export const getDiscussion = (id: string) => discussionById.get(id) ?? null;
export const getVirtueLesson = (id: string) => virtueLessonById.get(id) ?? null;
export const getMass = (id: string) => massById.get(id) ?? null;
export const getMonthly = (id: string) => monthlyById.get(id) ?? null;

export function virtueByWeek(week: number | null): VirtueDefinition | null {
  if (!week) return null;
  return virtueDefinitions.find((item) => item.weekNumber === week) ?? null;
}

export type CycleId = 'A' | 'B' | 'C';

export function yearByCycle(cycle: string): LiturgicalYearFile {
  return liturgicalYears.find((year) => year.meta.sundayCycle === cycle) ?? liturgicalYears[0];
}

export function cycleForDate(date: string): CycleId | null {
  const found = liturgicalYears.find((year) => year.meta.start <= date && date <= year.meta.end);
  return (found?.meta.sundayCycle as CycleId) ?? null;
}

export function resolveCycle(preference: LectionaryYear, date: string): CycleId {
  if (preference !== 'auto') return preference;
  const match = cycleForDate(date);
  if (match) return match;
  const ordered = [...liturgicalYears].sort((a, b) => (a.meta.start < b.meta.start ? -1 : 1));
  const upcoming = ordered.find((year) => year.meta.start > date);
  return (upcoming ?? ordered[ordered.length - 1]).meta.sundayCycle as CycleId;
}

export function planSource(cycle: CycleId): PlanSource {
  const year = yearByCycle(cycle);
  return {
    start: year.meta.start,
    end: year.meta.end,
    sundayCycle: year.meta.sundayCycle,
    yearLabel: year.meta.liturgicalYear,
    weekdayNote: year.meta.weekdayNote || year.meta.weekdayCycle,
    allYears: liturgicalYears.map((item) => ({
      cycle: item.meta.sundayCycle,
      start: item.meta.start,
      end: item.meta.end,
      label: item.meta.liturgicalYear,
    })),
    ageActions: familyActions,
    seasons: seasons.filter((season) => !season.ageGroup && season.yearCycle === cycle && Boolean(season.startDate)),
    dailyPlans: dailyPlans.filter((plan) => plan.yearCycle === cycle),
    prompts,
    virtues: virtueDefinitions,
    virtueLessons,
    discussions,
    quizzes,
    massCompanions: massCompanions.filter((item) => item.yearCycle === cycle),
    sundays: year.sundays,
    majorFeasts: year.majorFeasts,
    feastActivities,
    saints: saints.map((saint) => ({
      id: saint.id,
      feastDate: saint.feastDate,
      priority: saint.priority,
      name: saint.name,
    })),
    saintWeeks: saints
      .filter((saint) => saint.master?.weekNumber)
      .map((saint) => ({ id: saint.id, weekNumber: saint.master?.weekNumber ?? null })),
    bibleWeekIds: bibleStories
      .filter((story) => story.kind === 'bible-story')
      .map((story) => ({ ageGroup: story.ageGroup, weekNumber: story.weekNumber, id: story.id, yearCycle: (story as { yearCycle?: string | null }).yearCycle ?? null })),
    printableWeeks: printables.map((item) => ({ weekNumber: item.weekNumber, id: item.id, ageGroup: item.ageGroup ?? null, yearCycle: (item as { yearCycle?: string | null }).yearCycle ?? null })),
  };
}

export const STORY_FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'old-testament', label: 'Old Testament' },
  { id: 'new-testament', label: 'New Testament' },
  { id: 'jesus', label: 'Life of Jesus' },
  { id: 'mary', label: 'Mary' },
  { id: 'apostles', label: 'Apostles' },
  { id: 'saints', label: 'Saints' },
  { id: 'virtue', label: 'Virtues' },
] as const;

export type StoryCard = {
  key: string;
  kind: 'bible' | 'saint' | 'virtue';
  id: string;
  title: string;
  subtitle: string;
  category: string;
  weekNumber: number | null;
  ageGroup: string;
  reviewStatus: string;
  yearCycle?: string | null;
};

export function storyCards(): StoryCard[] {
  const cards: StoryCard[] = [];
  for (const story of bibleStories) {
    if (story.kind !== 'bible-story') continue;
    cards.push({
      key: story.id,
      kind: 'bible',
      id: story.id,
      title: story.title,
      subtitle: story.theme ?? story.testament ?? 'Bible story',
      category: story.category,
      weekNumber: story.weekNumber,
      ageGroup: story.ageGroup,
      reviewStatus: story.reviewStatus,
      yearCycle: (story as { yearCycle?: string | null }).yearCycle ?? null,
    });
  }
  for (const saint of saints) {
    for (const [age, story] of Object.entries(saint.stories)) {
      if (!story) continue;
      cards.push({
        key: story.id,
        kind: 'saint',
        id: saint.id,
        title: story.title,
        subtitle: saint.name,
        category: 'saints',
        weekNumber: story.weekNumber,
        ageGroup: age,
        reviewStatus: story.reviewStatus,
      });
    }
  }
  for (const lesson of virtueLessons) {
    if (lesson.ageGroup === 'master') continue;
    cards.push({
      key: lesson.id,
      kind: 'virtue',
      id: lesson.id,
      title: lesson.title,
      subtitle: 'Virtue lesson',
      category: 'virtue',
      weekNumber: lesson.weekNumber,
      ageGroup: lesson.ageGroup,
      reviewStatus: lesson.reviewStatus,
    });
  }
  return cards;
}

let searchCache: SearchDoc[] | null = null;

export function searchIndex(): SearchDoc[] {
  if (searchCache) return searchCache;
  const docs: SearchDoc[] = [];
  for (const card of storyCards()) {
    docs.push({
      kind: card.kind === 'bible' ? 'story' : card.kind,
      id: card.kind === 'bible' ? card.id : card.kind === 'saint' ? card.id : card.id,
      title: card.title,
      text: `${card.subtitle} ${card.category}`,
      ageGroup: card.ageGroup,
    });
  }
  for (const saint of saints) {
    const profile = saint.profiles['8-11'] ?? Object.values(saint.profiles)[0];
    docs.push({
      kind: 'saint',
      id: saint.id,
      title: saint.name,
      text: `${saint.role} ${saint.patronage.join(' ')} ${profile?.oneLiner ?? ''} ${saint.notes ?? ''}`,
    });
  }
  for (const prayer of prayers) {
    docs.push({ kind: 'prayer', id: prayer.id, title: prayer.title, text: `${prayer.shelf} ${prayer.text}` });
  }
  for (const quiz of quizzes) {
    docs.push({
      kind: 'quiz',
      id: quiz.id,
      title: quiz.title,
      text: quiz.theme,
      ageGroup: quiz.ageGroup,
    });
  }
  for (const guide of guides) {
    docs.push({
      kind: 'guide',
      id: guide.id,
      title: guide.title,
      text: `${guide.topic} ${stripMarkup(guide.body).slice(0, 240)}`,
      ageGroup: guide.ageGroup ?? undefined,
    });
  }
  for (const printable of printables) {
    docs.push({
      kind: 'printable',
      id: printable.id,
      title: printable.title,
      text: printable.theme,
      ageGroup: printable.ageGroup ?? undefined,
    });
  }
  for (const mass of massCompanions) {
    docs.push({
      kind: 'gospel',
      id: mass.id,
      title: mass.title,
      text: `${mass.season} Year ${mass.yearCycle ?? ''} ${mass.scriptureRefs.join(' ')}`,
      ageGroup: mass.ageGroup,
    });
  }
  for (const feast of feastActivities) {
    docs.push({ kind: 'feast', id: feast.id, title: feast.title, text: feast.feastDate });
  }
  searchCache = docs;
  return docs;
}

export function labelFor(kind: string, id: string): string {
  if (kind === 'story' || kind === 'bible') return getBibleStory(id)?.title ?? id;
  if (kind === 'saint') return getSaint(id)?.name ?? id;
  if (kind === 'prayer') return getPrayer(id)?.title ?? id;
  if (kind === 'guide') return getGuide(id)?.title ?? id;
  if (kind === 'printable') return getPrintable(id)?.title ?? id;
  if (kind === 'quiz') return getQuiz(id)?.title ?? id;
  if (kind === 'virtue') return getVirtueLesson(id)?.title ?? id;
  if (kind === 'gospel') return getMass(id)?.title ?? id;
  if (kind === 'feast') return getFeastActivity(id)?.title ?? id;
  if (kind === 'discussion') return getDiscussion(id)?.title ?? id;
  return id;
}

export const LIBRARY_RANGE = {
  start: liturgicalYears.map((year) => year.meta.start).sort()[0],
  end: liturgicalYears.map((year) => year.meta.end).sort().at(-1) ?? calendarMeta.end,
  label: liturgicalYears.map((year) => `Year ${year.meta.sundayCycle}: ${year.meta.start} – ${year.meta.end}`).join(' · '),
  cycle: liturgicalYears.map((year) => year.meta.sundayCycle).join('/'),
};
