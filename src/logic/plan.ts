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
  bibleWeekIds: { ageGroup: string; weekNumber: number | null; id: string }[];
  printableWeeks: { weekNumber: number | null; id: string; ageGroup?: string | null }[];
  yearLabel?: string;
  weekdayNote?: string;
  allYears?: { cycle: string; start: string; end: string; label?: string }[];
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
    (promptIndex ? source.prompts.find((item) => item.ageGroup === age && item.dayIndex === promptIndex) : null) ??
    source.prompts.find((item) => item.ageGroup === age && item.date === date) ??
    null;
  const virtue = weekNumber ? source.virtues.find((item) => item.weekNumber === weekNumber) ?? null : null;
  const virtueLesson =
    source.virtueLessons.find((item) => item.ageGroup === age && item.weekNumber === weekNumber) ?? null;
  const bibleStoryId =
    source.bibleWeekIds.find((item) => item.ageGroup === age && item.weekNumber === weekNumber)?.id ?? null;
  const discussion =
    source.discussions.find((item) => item.ageGroup === age && item.weekNumber === weekNumber) ?? null;
  const quiz = weekNumber
    ? source.quizzes.find((item) => item.ageGroup === age && item.order === weekNumber) ?? null
    : null;
  const printableId =
    source.printableWeeks.find((item) => item.weekNumber === weekNumber && item.ageGroup === age)?.id ??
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
    upcoming,
  };
}
