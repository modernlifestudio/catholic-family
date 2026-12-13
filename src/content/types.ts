export const AGE_BANDS = ['2-4', '5-7', '8-11', '12-14', '15-18'] as const;
export type AgeBand = (typeof AGE_BANDS)[number];

export type BibleStory = {
  /** Build 17: Cycle A/B/C tag from the source file; absent = shared fallback. */
  yearCycle?: 'A' | 'B' | 'C';
  id: string;
  storyId: string;
  title: string;
  ageGroup: string;
  testament: 'OT' | 'NT' | null;
  category: string;
  weekNumber: number | null;
  theme: string | null;
  readingMinutes: number;
  scriptureRefs: string[];
  cccRefs: string[];
  sources: string[];
  reviewStatus: string;
  kind: 'bible-story' | 'bible-master';
  body: string;
};

export type SaintProfile = {
  id: string;
  title: string;
  oneLiner: string;
  body: string;
  scriptureRefs: string[];
  cccRefs: string[];
  sources: string[];
  reviewStatus: string;
};

export type SaintStory = {
  id: string;
  title: string;
  body: string;
  readingMinutes: number;
  scriptureRefs: string[];
  cccRefs: string[];
  sources: string[];
  reviewStatus: string;
  weekNumber: number | null;
};

export type SaintMaster = {
  id: string;
  title: string;
  body: string;
  weekNumber: number | null;
  feastDate: string;
  scriptureRefs: string[];
  cccRefs: string[];
  sources: string[];
  reviewStatus: string;
};

export type Saint = {
  id: string;
  name: string;
  feastDate: string;
  role: string;
  patronage: string[];
  priority: boolean;
  reviewStatus: string;
  notes: string | null;
  profiles: Partial<Record<AgeBand, SaintProfile>>;
  stories: Partial<Record<AgeBand, SaintStory>>;
  master: SaintMaster | null;
};

export type VirtueDefinition = {
  id: string;
  title: string;
  weekNumber: number | null;
  definition: string;
  seasonContext: string | null;
  scriptureRefs: string[];
  cccRefs: string[];
  reviewStatus: string;
};

export type VirtueLesson = {
  /** Build 17: Cycle A/B/C tag from the source file; absent = shared fallback. */
  yearCycle?: 'A' | 'B' | 'C';
  id: string;
  virtueId: string | null;
  title: string;
  ageGroup: string;
  weekNumber: number | null;
  seasonContext: string | null;
  scriptureRefs: string[];
  cccRefs: string[];
  sources: string[];
  reviewStatus: string;
  body: string;
};

export type Prayer = {
  id: string;
  title: string;
  text: string;
  shelf: string;
  ages: string[];
  scriptureRefs: string[];
  cccRefs: string[];
  sources: string[];
  reviewStatus: string;
  notes: string | null;
  libraryNote: string | null;
  traditional: boolean;
};

export type PrayerPrompt = {
  /** Build 17: Cycle A/B/C tag from the source file; absent = shared fallback. */
  yearCycle?: 'A' | 'B' | 'C';
  id: string;
  ageGroup: string;
  dayIndex: number;
  date: string;
  title: string;
  traditionalPrayer: string | null;
  prayerText: string;
  intention: string;
  reflection: string;
  scriptureRefs: string[];
  cccRefs: string[];
  sources: string[];
  reviewStatus: string;
};

/** Question kinds supported by the quiz screen and the validator (schema v2). */
export const QUESTION_TYPES = ['multiple_choice', 'true_false', 'order', 'match', 'symbol', 'scenario'] as const;
export type QuestionType = (typeof QUESTION_TYPES)[number];

export type QuizQuestion = {
  prompt: string;
  choices: string[];
  answerIndex: number;
  type: string;
  /** Shown after the answer: the teaching in plain words (schema v2). */
  explanation?: string;
  /** 1 easy, 2 standard, 3 stretch (schema v2). */
  difficulty?: 1 | 2 | 3;
  /** Catechism paragraphs or Scripture citations behind the answer (schema v2). */
  refs?: string[];
  /** Matching questions: left/right pairs in the correct pairing (schema v2). */
  pairs?: [string, string][];
  /** Ordering questions: items in the correct order (schema v2). */
  order?: string[];
  /** Build 17: dedicated Sunday Gospel quiz question (Cycle A / Cycle C). */
  gospel?: boolean;
};

export type Quiz = {
  /** Build 17: Cycle A/B/C tag from the source file; absent = shared fallback. */
  yearCycle?: 'A' | 'B' | 'C';
  id: string;
  ageGroup: string;
  title: string;
  theme: string;
  quizType: string;
  order: number;
  questions: QuizQuestion[];
  /** 1 = legacy file, 2 = upgraded schema (direct prompts, optional explanations). */
  schemaVersion?: number;
  puzzle: { type: string; prompt: string; answer: string } | null;
  scriptureRefs: string[];
  cccRefs: string[];
  sources: string[];
  reviewStatus: string;
  body: string;
};

export type Season = {
  id: string;
  season: string;
  title: string;
  theme: string;
  startDate: string;
  endDate: string;
  ageGroup?: string | null;
  yearCycle?: string | null;
  scriptureRefs: string[];
  cccRefs: string[];
  sources: string[];
  reviewStatus: string;
  body: string;
};

export type FeastActivity = {
  id: string;
  feastId: string;
  feastDate: string;
  title: string;
  ageGroup?: string | null;
  ages: string[];
  scriptureRefs: string[];
  cccRefs: string[];
  sources: string[];
  reviewStatus: string;
  body: string;
};

export type DailyPlan = {
  id: string;
  date: string;
  dayIndex: number;
  title: string;
  yearCycle?: string | null;
  virtue: string | null;
  action: string | null;
  virtueWeek: number | null;
  prayerDay: number | null;
  sources: string[];
  reviewStatus: string;
  body: string;
};

export type SundayCelebration = {
  id: string;
  date: string;
  title: string;
  season: string;
  rank: string;
  color: string;
  lectionary?: number;
  yearCycle?: string;
  readings?: { first?: string; second?: string; gospel?: string; procession?: string };
  sources?: string[];
  notes?: string;
};

export type MajorFeast = {
  id: string;
  date: string;
  title: string;
  yearCycle?: string;
  rank?: string;
  holy_day?: boolean | null;
  color?: string;
  lectionary?: number | null;
  readings_note?: string;
  sources?: string[];
};

export type MassCompanion = {
  id: string;
  sundayId: string;
  ageGroup: string;
  date: string;
  yearCycle?: string | null;
  title: string;
  season: string;
  color: string;
  lectionary: number | null;
  scriptureRefs: string[];
  cccRefs: string[];
  sources: string[];
  reviewStatus: string;
  body: string;
};

export type Discussion = {
  /** Build 17: Cycle A/B/C tag from the source file; absent = shared fallback. */
  yearCycle?: 'A' | 'B' | 'C';
  id: string;
  title: string;
  theme: string;
  ageGroup: string;
  weekNumber: number | null;
  scriptureRefs: string[];
  cccRefs: string[];
  sources: string[];
  reviewStatus: string;
  body: string;
};

export type Printable = {
  /** Build 17: Cycle A/B/C tag from the source file; absent = shared fallback. */
  yearCycle?: 'A' | 'B' | 'C';
  id: string;
  title: string;
  theme: string;
  weekNumber: number | null;
  ageGroup?: string | null;
  ages: string[];
  materials: string[];
  scriptureRefs: string[];
  cccRefs: string[];
  sources: string[];
  reviewStatus: string;
  hasPdf: boolean;
  body: string;
};

export type ParentGuide = {
  id: string;
  title: string;
  topic: string;
  ageGroup?: string | null;
  ages?: string[];
  seasonTags: string[];
  index: number;
  scriptureRefs: string[];
  cccRefs: string[];
  sources: string[];
  reviewStatus: string;
  body: string;
};

export type MonthlyChallenge = {
  id: string;
  title: string;
  theme: string;
  month: number;
  year: number;
  yearCycle?: string | null;
  ageGroup?: string | null;
  ages: string[];
  scriptureRefs: string[];
  cccRefs: string[];
  sources: string[];
  reviewStatus: string;
  body: string;
};

export type CalendarMeta = {
  liturgicalYear: string;
  sundayCycle: string;
  weekdayCycle: string;
  weekdayNote?: string;
  start: string;
  end: string;
  principalCelebrations: Record<string, string>;
  sources: string[];
  reviewStatus: string;
};

export type LiturgicalYearFile = {
  meta: CalendarMeta;
  sundays: SundayCelebration[];
  majorFeasts: MajorFeast[];
};

export type ContentStats = {
  generatedAt: string;
  liturgicalYear: string;
  range: { start: string; end: string };
  sundayCycle: string;
  weekdayCycle: string;
  years?: { cycle: string; liturgicalYear: string; start: string; end: string; sundays: number; majorFeasts: number; reviewStatus: string }[];
  counts: Record<string, number>;
  byAge?: Record<string, Record<string, number>>;
  byYear?: Record<string, Record<string, number>>;
  reviewStatus: Record<string, Record<string, number>>;
  sources: Record<string, unknown>;
  honesty: Record<string, string>;
};
