import type { AgeBand, Quiz, Saint } from '../content/types';
import { formatFeastDate } from './dates';

export type Rng = () => number;

export function seedFrom(text: string): number {
  let hash = 2166136261;
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function mulberry32(seed: number): Rng {
  let value = seed >>> 0;
  return () => {
    value += 0x6d2b79f5;
    let next = value;
    next = Math.imul(next ^ (next >>> 15), next | 1);
    next ^= next + Math.imul(next ^ (next >>> 7), next | 61);
    return ((next ^ (next >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle<T>(items: T[], rng: Rng): T[] {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(rng() * (index + 1));
    [copy[index], copy[swap]] = [copy[swap], copy[index]];
  }
  return copy;
}

function pick<T>(items: T[], rng: Rng): T {
  return items[Math.floor(rng() * items.length)];
}

export type WhoAmIRound = {
  saintId: string;
  name: string;
  clues: string[];
  choices: { id: string; name: string }[];
};

function cluesFor(saint: Saint): string[] {
  const clues: string[] = [];
  if (saint.role.trim()) clues.push(`Remembered in the Church’s calendar as ${saint.role.trim()}.`);
  if (saint.feastDate) clues.push(`Feast day: ${formatFeastDate(saint.feastDate)}.`);
  if (saint.patronage.length) {
    clues.push(`People ask this saint’s prayers especially for ${saint.patronage.join(', ')}.`);
  }
  return clues;
}

export function choiceCount(age: AgeBand): number {
  if (age === '2-4') return 2;
  if (age === '5-7') return 3;
  return 4;
}

export function whoAmIRound(saints: Saint[], age: AgeBand, rng: Rng): WhoAmIRound | null {
  const usable = saints.filter((saint) => cluesFor(saint).length >= 2);
  if (usable.length < 2) return null;
  const saint = pick(usable, rng);
  const others = shuffle(
    usable.filter((item) => item.id !== saint.id),
    rng,
  ).slice(0, choiceCount(age) - 1);
  return {
    saintId: saint.id,
    name: saint.name,
    clues: cluesFor(saint),
    choices: shuffle(
      [saint, ...others].map((item) => ({ id: item.id, name: item.name })),
      rng,
    ),
  };
}

export type MemoryCard = {
  key: string;
  pairId: string;
  face: string;
  kind: 'name' | 'patronage';
};

export function memoryDeck(saints: Saint[], pairCount: number, rng: Rng): MemoryCard[] {
  const usable = saints.filter((saint) => saint.patronage[0]);
  const chosen = shuffle(usable, rng).slice(0, pairCount);
  const cards: MemoryCard[] = [];
  for (const saint of chosen) {
    cards.push({ key: `${saint.id}-name`, pairId: saint.id, face: saint.name, kind: 'name' });
    cards.push({
      key: `${saint.id}-patron`,
      pairId: saint.id,
      face: saint.patronage[0],
      kind: 'patronage',
    });
  }
  return shuffle(cards, rng);
}

export type OrderRound = {
  prompt: string;
  items: { id: string; title: string; weekNumber: number }[];
};

export function orderRound(
  stories: { id: string; title: string; weekNumber: number | null }[],
  count: number,
  rng: Rng,
): OrderRound | null {
  const ordered = stories
    .filter((story): story is { id: string; title: string; weekNumber: number } => story.weekNumber != null)
    .sort((a, b) => a.weekNumber - b.weekNumber);
  const starts = ordered
    .map((story, index) => ({ story, index }))
    .filter(({ index }) => index + count <= ordered.length)
    .filter(({ index }) => ordered[index + count - 1].weekNumber === ordered[index].weekNumber + count - 1);
  if (!starts.length) return null;
  const start = pick(starts, rng);
  const slice = ordered.slice(start.index, start.index + count);
  return {
    prompt: 'Put these Bible stories in the order this library tells them through the year.',
    items: shuffle(slice, rng),
  };
}

export function orderIsCorrect(items: { weekNumber: number }[]): boolean {
  for (let index = 1; index < items.length; index += 1) {
    if (items[index].weekNumber < items[index - 1].weekNumber) return false;
  }
  return true;
}

export type MatchPair = { id: string; name: string; patronage: string };

export type NamePuzzle = { prompt: string; answer: string; hint: string };

export function puzzleWord(name: string): string {
  const rest = name.replace(/^(Saint|St\.?|Blessed|Pope|The)\s+/i, '').trim();
  const word = rest.split(/\s+/)[0] ?? rest;
  return word
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^A-Za-z]/g, '')
    .toUpperCase();
}

export function namePuzzle(saints: Saint[], rng: Rng): NamePuzzle | null {
  const usable = saints.filter((saint) => {
    const word = puzzleWord(saint.name);
    return word.length >= 4 && word.length <= 14;
  });
  if (!usable.length) return null;
  const saint = pick(usable, rng);
  const answer = puzzleWord(saint.name);
  let scrambled = answer;
  for (let attempt = 0; attempt < 8 && scrambled === answer; attempt += 1) {
    scrambled = shuffle(answer.split(''), rng).join('');
  }
  if (scrambled === answer) scrambled = `${answer.slice(1)}${answer[0]}`;
  return {
    prompt: `Unscramble this saint’s name: ${scrambled}`,
    answer,
    hint: `${formatFeastDate(saint.feastDate)}${saint.role ? ` · ${saint.role}` : ''}`,
  };
}

export function matchRound(saints: Saint[], count: number, rng: Rng): MatchPair[] {
  return shuffle(
    saints.filter((saint) => saint.patronage[0]),
    rng,
  )
    .slice(0, count)
    .map((saint) => ({ id: saint.id, name: saint.name, patronage: saint.patronage[0] }));
}

const LITURGICAL_THEME = /advent|lent|easter|holy day|liturgical|pentecost|mass|colour|color/i;
const SYMBOL_THEME = /altar|sacrament|rosary|eucharist|liturgical color|church building|baptism|vestment/i;
const BIBLE_THEME = /bible|gospel|creation|beatitude|covenant|scripture/i;

export function questionsFromQuizzes(quizzes: Quiz[], theme: 'liturgical' | 'symbol' | 'bible', count: number, rng: Rng) {
  const pattern = theme === 'liturgical' ? LITURGICAL_THEME : theme === 'bible' ? BIBLE_THEME : SYMBOL_THEME;
  const pool = quizzes.flatMap((quiz) =>
    pattern.test(quiz.theme)
      ? quiz.questions.map((question) => ({
          ...question,
          sourceTitle: quiz.title,
          sources: quiz.sources,
          cccRefs: quiz.cccRefs,
        }))
      : [],
  );
  return shuffle(pool, rng).slice(0, count);
}
