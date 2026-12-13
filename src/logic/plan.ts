import type {
  AgeBand,
  DailyPlan,
  Discussion,
  FeastActivity,
  MajorFeast,
  MassCompanion,
  PrayerPrompt,
  Quiz,
  Season,
  SundayCelebration,
  VirtueDefinition,
  VirtueLesson,
} from '../content/types';
import { addDays, daysBetween, monthDay } from './dates';

export type PlanSource = {
  start: string;
  end: string;
  sundayCycle: string;
  seasons: Season[];
  dailyPlans: DailyPlan[];
  prompts: PrayerPrompt[];
  virtues: VirtueDefinition[];
  virtueLessons: VirtueLesson[];
  discussions: Discussion[];
  quizzes: Quiz[];
  massCompanions: MassCompanion[];
  sundays: SundayCelebration[];
  majorFeasts: MajorFeast[];
  feastActivities: FeastActivity[];
  saints: { id: string; feastDate: string; priority: boolean; name: string }[];
  saintWeeks: { id: string; weekNumber: number | null }[];
  bibleWeekIds: { ageGroup: string; weekNumber: number | null; id: string; yearCycle?: string | null }[];
  printableWeeks: { weekNumber: number | null; id: string; ageGroup?: string | null; yearCycle?: string | null }[];
  yearLabel?: string;
  weekdayNote?: string;
  allYears?: { cycle: string; start: string; end: string; label?: string }[];
  /** Build 17: age-tailored family action for each virtue week (1-52) and age band. */
  ageActions?: { week: number; actions: Record<string, string> }[];
};

export type DayPlan = {
  date: string;
  inLibrary: boolean;
  notice: string | null;
  season: Season | null;
  daily: DailyPlan | null;
  dayIndex: number | null;
  weekNumber: number | null;
  saintIds: string[];
  weekSaintId: string | null;
  prompt: PrayerPrompt | null;
  virtue: VirtueDefinition | null;
  virtueLesson: VirtueLesson | null;
  bibleStoryId: string | null;
  discussion: Discussion | null;
  quiz: Quiz | null;
  printableId: string | null;
  sunday: SundayCelebration | null;
  mass: MassCompanion | null;
  action: string | null;
  /** The active child's age-tailored action for this week's virtue, shown alongside the shared family plan. */
  ageAction: string | null;
  upcoming: { date: string; title: string } | null;
};

export function seasonForDate(seasons: Season[], date: string): Season | null {
  return (
    seasons.find(
      (season) =>
        !season.ageGroup &&
        Boolean(season.startDate) &&
        Boolean(season.endDate) &&
        season.startDate <= date &&
        date <= season.endDate,
    ) ?? null
  );
}

export function sundayOnOrBefore(sundays: SundayCelebration[], date: string): SundayCelebration | null {
  const previous = sundays
    .filter((sunday) => sunday.date <= date && daysBetween(sunday.date, date) <= 6)
    .sort((a, b) => (a.date < b.date ? 1 : -1));
  return previous[0] ?? null;
}

/** Build 17: Cycle A/B/C rotation. Items tagged with a yearCycle win for that cycle; untagged items are the shared fallback. */
export function pickForCycle<T>(items: T[], cycle: string, match: (item: T) => boolean): T | null {
  const hits = items.filter(match);
  const cycleOf = (item: T) => (item as { yearCycle?: string | null }).yearCycle ?? null;
  return hits.find((item) => cycleOf(item) === cycle) ?? hits.find((item) => !cycleOf(item)) ?? null;
}

/** Quiz order for a week. Cycle B (2026-27) keeps orders 1-52; Cycle C uses the second bank, orders 53-104; Cycle A uses 1-52 offset by half a year so the same quiz never lands in the same week. */
export function quizOrderForWeek(week: number, cycle: string): number {
  if (cycle === 'C') return week + 52;
  if (cycle === 'A') return ((week + 25) % 52) + 1;
  return week;
}

/** Build 17: the weekly quiz for a cycle. A quiz tagged for the cycle (the dedicated Sunday Gospel quizzes for Cycle A and Cycle C, order = week) wins; otherwise the shared bank is used: Cycle B orders 1-52, Cycle C 53-104, Cycle A 1-52 offset by 26 weeks. */
export function quizForWeek<T extends { ageGroup: string; order: number; yearCycle?: string | null }>(quizzes: T[], age: string, week: number, cycle: string): T | null {
  const tagged = quizzes.find((item) => item.ageGroup === age && item.yearCycle === cycle && item.order === week);
  if (tagged) return tagged;
  const shared = quizzes.filter((item) => item.ageGroup === age && !item.yearCycle);
  return shared.find((item) => item.order === quizOrderForWeek(week, cycle)) ?? shared.find((item) => item.order === week) ?? null;
}

/** Build 17: the quiz browse list for the active cycle. Quizzes tagged for another cycle are hidden; shared quizzes stay listed. */
export function quizzesForCycle<T extends { yearCycle?: string | null }>(quizzes: T[], cycle: string): T[] {
  return quizzes.filter((item) => !item.yearCycle || item.yearCycle === cycle);
}

export function ageActionFor(
  ageActions: PlanSource['ageActions'],
  week: number | null,
  age: AgeBand,
): string | null {
  if (!ageActions || !week) return null;
  const normalised = ((week - 1) % 52) + 1;
  return ageActions.find((item) => item.week === normalised)?.actions[age] ?? null;
}

export function buildDayPlan(date: string, age: AgeBand, source: PlanSource): DayPlan {
  const inLibrary = date >= source.start && date <= source.end;
  const season = seasonForDate(source.seasons, date);
  const daily = source.dailyPlans.find((plan) => plan.date === date) ?? null;
  const dayIndex = daily?.dayIndex ?? (inLibrary ? daysBetween(source.start, date) + 1 : null);
  const weekNumber = daily?.virtueWeek ?? (dayIndex ? Math.ceil(dayIndex / 7) : null);
  const saintIds = source.saints
    .filter((saint) => saint.feastDate === monthDay(date))
    .sort((a, b) => Number(b.priority) - Number(a.priority) || a.name.localeCompare(b.name))
    .map((saint) => saint.id);
  const weekSaintId = weekNumber ? source.saintWeeks.find((saint) => saint.weekNumber === weekNumber)?.id ?? null : null;
  const promptIndex = daily?.prayerDay ?? dayIndex;
  const prompt =
    (promptIndex ? pickForCycle(source.prompts, source.sundayCycle, (item) => item.ageGroup === age && item.dayIndex === promptIndex) : null) ??
    source.prompts.find((item) => item.ageGroup === age && item.date === date) ??
    null;
  const virtue = weekNumber ? source.virtues.find((item) => item.weekNumber === weekNumber) ?? null : null;
  const virtueLesson =
    pickForCycle(source.virtueLessons, source.sundayCycle, (item) => item.ageGroup === age && item.weekNumber === weekNumber);
  const bibleStoryId =
    pickForCycle(source.bibleWeekIds, source.sundayCycle, (item) => item.ageGroup === age && item.weekNumber === weekNumber)?.id ?? null;
  const discussion =
    pickForCycle(source.discussions, source.sundayCycle, (item) => item.ageGroup === age && item.weekNumber === weekNumber);
  const quiz = weekNumber ? quizForWeek(source.quizzes, age, weekNumber, source.sundayCycle) : null;
  const printableId =
    pickForCycle(source.printableWeeks, source.sundayCycle, (item) => item.weekNumber === weekNumber && item.ageGroup === age)?.id ??
    source.printableWeeks.find((item) => item.weekNumber === weekNumber && !item.ageGroup)?.id ??
    null;
  const sunday = inLibrary ? sundayOnOrBefore(source.sundays, date) : null;
  const mass = sunday
    ? source.massCompanions.find((item) => item.sundayId === sunday.id && item.ageGroup === age) ?? null
    : null;
  const upcomingPool = [
    ...source.sundays.map((item) => ({ date: item.date, title: item.title })),
    ...source.majorFeasts.map((item) => ({ date: item.date, title: item.title })),
  ];
  const upcoming =
    upcomingPool
      .filter((item) => item.date > date && item.date <= addDays(date, 21))
      .sort((a, b) => (a.date < b.date ? -1 : 1))[0] ?? null;

  const published = source.allYears ?? [];
  const covering = published.find((year) => year.start <= date && date <= year.end);
  const notice = inLibrary
    ? null
    : covering && covering.cycle !== source.sundayCycle
      ? `${date} falls in Sunday cycle ${covering.cycle} (${covering.start} to ${covering.end}). This screen is using cycle ${source.sundayCycle}. Choose Auto, or switch the lectionary year, in Settings.`
      : published.length
        ? `${date} is outside every Sunday cycle in this library: ${published.map((year) => `${year.cycle} (${year.start} to ${year.end})`).join('; ')}. Saints with this month and day are still listed.`
        : `The included liturgical year is ${source.start} to ${source.end} (Sunday cycle ${source.sundayCycle}). ${date} is outside that library, so there is no assigned daily plan. Saints with this month and day in the roster are still listed.`;

  return {
    date,
    inLibrary,
    notice,
    season,
    daily,
    dayIndex,
    weekNumber,
    saintIds,
    weekSaintId: inLibrary ? weekSaintId : null,
    prompt: inLibrary ? prompt : null,
    virtue: inLibrary ? virtue : null,
    virtueLesson: inLibrary ? virtueLesson : null,
    bibleStoryId: inLibrary ? bibleStoryId : null,
    discussion: inLibrary ? discussion : null,
    quiz: inLibrary ? quiz : null,
    printableId: inLibrary ? printableId : null,
    sunday,
    mass,
    action: daily?.action ?? null,
    ageAction: inLibrary ? ageActionFor(source.ageActions, weekNumber, age) : null,
    upcoming,
  };
}

/** Build 17: the Everyday prompt list for one band and cycle. Cycle-tagged prompts replace the shared pool when present; otherwise the shared pool is used. */
export function promptsForCycle<T extends { ageGroup: string }>(items: T[], age: string, cycle: string): T[] {
  const cycleOf = (item: T) => (item as { yearCycle?: string | null }).yearCycle ?? null;
  const band = items.filter((item) => item.ageGroup === age);
  const tagged = band.filter((item) => cycleOf(item) === cycle);
  return tagged.length ? tagged : band.filter((item) => !cycleOf(item));
}

/** Build 17: a browse list for the active cycle (Bible stories, printables). Items tagged for another cycle are hidden; an item tagged for this cycle replaces the shared (untagged) item with the same key; shared items with no cycle-specific match stay as the fallback (e.g. Cycle A). */
export function listForCycle<T>(items: T[], cycle: string, key: (item: T) => string): T[] {
  const cycleOf = (item: T) => (item as { yearCycle?: string | null }).yearCycle ?? null;
  const own = items.filter((item) => cycleOf(item) === cycle);
  const ownKeys = new Set(own.map(key));
  return items.filter((item) => {
    const c = cycleOf(item);
    if (c) return c === cycle;
    return !ownKeys.has(key(item));
  });
}

/** Build 17: cycle keys for the browse lists. A Bible story is replaced week-for-week and band-for-band; saint and virtue cards are never cycle-specific. */
export function storyCycleKey(card: { kind: string; key: string; weekNumber: number | null; ageGroup: string }): string {
  return card.kind === 'bible' ? 'bible:' + card.weekNumber + ':' + card.ageGroup : card.key;
}
export function printableCycleKey(item: { weekNumber: number | null; ageGroup?: string | null; id: string }): string {
  return item.weekNumber == null ? item.id : item.weekNumber + ':' + (item.ageGroup ?? '');
}
