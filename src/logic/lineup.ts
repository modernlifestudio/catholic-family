import { PAGES } from '../colouring/pages';
import type { AgeBand } from '../content/types';

/** The real number of Quiet Pages, so the copy never goes stale. */
export const QUIET_PAGE_COUNT = PAGES.length;

export type GameArt = 'saints' | 'bible' | 'puzzle' | 'colour';

export type GameFeature = {
  kind: string;
  title: string;
  subtitle: string;
  art: GameArt;
};

const YOUNG: GameFeature[] = [
  { kind: 'colouring', title: 'Quiet Pages', subtitle: QUIET_PAGE_COUNT + ' pages to colour, silent at Mass', art: 'colour' },
  { kind: 'match', title: 'Simple match', subtitle: 'Two saints and the care they are known for', art: 'saints' },
  { kind: 'who-am-i', title: 'Who is this?', subtitle: 'Two choices from the calendar', art: 'puzzle' },
  { kind: 'bible', title: 'Story order', subtitle: 'Three Bible stories, earliest first', art: 'bible' },
];

const CHILD: GameFeature[] = [
  { kind: 'match', title: 'Saints Match', subtitle: 'Pair a saint with a care they are known for', art: 'saints' },
  { kind: 'bible', title: 'Story order', subtitle: 'Put the Bible stories back in order', art: 'bible' },
  { kind: 'memory', title: 'Memory', subtitle: 'A small set of names and patronages', art: 'puzzle' },
  { kind: 'colouring', title: 'Quiet Pages', subtitle: QUIET_PAGE_COUNT + ' pages to colour, silent at Mass', art: 'colour' },
];

const MIDDLE: GameFeature[] = [
  { kind: 'memory', title: 'Memory', subtitle: 'Match a saint’s name to a patronage', art: 'saints' },
  { kind: 'bible', title: 'Story order', subtitle: 'The year’s Bible stories, in order', art: 'bible' },
  { kind: 'puzzle', title: 'Name puzzle', subtitle: 'Unscramble a saint from the calendar', art: 'puzzle' },
  { kind: 'match', title: 'Saints Match', subtitle: 'Pair each saint with what they are known for', art: 'saints' },
  { kind: 'colouring', title: 'Quiet Pages', subtitle: QUIET_PAGE_COUNT + ' detailed pages to colour, also at Mass', art: 'colour' },
];

const YOUNG_TEEN: GameFeature[] = [
  { kind: 'virtue', title: 'Virtue scenario', subtitle: 'Choose an act that fits this week’s virtue', art: 'puzzle' },
  { kind: 'who-am-i', title: 'Who am I?', subtitle: 'Feast day, role, and patronage', art: 'saints' },
  { kind: 'citation', title: 'Citation quiz', subtitle: 'Find the Scripture passage for each theme', art: 'bible' },
  { kind: 'mass-prep', title: 'Mass prep', subtitle: 'Order the Mass, then find the Gospel citation', art: 'bible' },
];

const OLDER: GameFeature[] = [
  { kind: 'reflection', title: 'Reflection cards', subtitle: 'A discussion from this week’s virtue', art: 'bible' },
  { kind: 'journal', title: 'Prayer journal', subtitle: 'One honest line, kept on this device', art: 'puzzle' },
  { kind: 'citation', title: 'Citation quiz', subtitle: 'Find where each teaching comes from in Scripture', art: 'saints' },
  { kind: 'mass-prep', title: 'Mass prep', subtitle: 'The shape of the Mass and today’s Gospel citation', art: 'bible' },
];

export function gameLineup(age: AgeBand): GameFeature[] {
  if (age === '2-4') return YOUNG;
  if (age === '5-7') return CHILD;
  if (age === '8-11') return MIDDLE;
  if (age === '12-14') return YOUNG_TEEN;
  return OLDER;
}

export function gamesBlurb(age: AgeBand, quizCount: number): string {
  if (age === '2-4') return `${quizCount} short quizzes, plus colouring, a two-card match, and a two-choice saint guess.`;
  if (age === '5-7') return `${quizCount} short quizzes, plus matching, story order, and memory. Colouring is optional.`;
  if (age === '8-11') return `${quizCount} quizzes, plus memory, story order, a name puzzle, and Quiet Pages colouring.`;
  if (age === '12-14') return `${quizCount} quizzes with serious choices, plus a virtue scenario, citation practice, and Mass prep.`;
  return `${quizCount} quizzes, plus reflection, a prayer journal, citation practice, and Mass prep. No colouring pages.`;
}

export function primarySheetLabel(age: AgeBand): 'Colouring' | 'Puzzles' | 'Worksheets' | 'Journals' {
  if (age === '2-4' || age === '5-7') return 'Colouring';
  if (age === '8-11') return 'Puzzles';
  if (age === '12-14') return 'Worksheets';
  return 'Journals';
}
