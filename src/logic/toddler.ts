import type { AgeBand } from '../content/types';
import { shuffle, type Rng } from './games';

/** Build 18: games for ages 2–4 are picture-first, short words, no timer, no score. */
export const TODDLER_MAX_CHOICES = 3;
export const TODDLER_MATCH_PAIRS = 2;
export const TODDLER_STORY_STEPS = 3;
export const TODDLER_MAX_WORDS = 8;

export function isToddler(age: AgeBand): boolean {
  return age === '2-4';
}

export type ToddlerPair = { id: string; saint: string; picture: string; word: string };

/** Saints a toddler can know by one picture. Labels are 1–3 words. */
export const TODDLER_SAINT_PAIRS: ToddlerPair[] = [
  { id: 'francis', saint: 'St Francis', picture: '🐦', word: 'Birds' },
  { id: 'nicholas', saint: 'St Nicholas', picture: '🎁', word: 'Gifts' },
  { id: 'patrick', saint: 'St Patrick', picture: '☘️', word: 'Shamrock' },
  { id: 'peter', saint: 'St Peter', picture: '🔑', word: 'Keys' },
  { id: 'joseph', saint: 'St Joseph', picture: '🔨', word: 'Hammer' },
  { id: 'therese', saint: 'St Thérèse', picture: '🌹', word: 'Roses' },
  { id: 'andrew', saint: 'St Andrew', picture: '🐟', word: 'Fish' },
  { id: 'cecilia', saint: 'St Cecilia', picture: '🎵', word: 'Music' },
  { id: 'anthony', saint: 'St Anthony', picture: '🔍', word: 'Lost things' },
  { id: 'george', saint: 'St George', picture: '🐉', word: 'Dragon' },
  { id: 'mary', saint: 'Mother Mary', picture: '💙', word: 'Blue' },
  { id: 'michael', saint: 'St Michael', picture: '🪽', word: 'Angel wings' },
];

export type ToddlerCard = { key: string; pairId: string; side: 'saint' | 'picture'; picture: string; label: string };

/** A 2×2 board: two saints and their two pictures, all face up. */
export function toddlerMatchDeck(rng: Rng, pairs = TODDLER_MATCH_PAIRS): ToddlerCard[] {
  const chosen = shuffle(TODDLER_SAINT_PAIRS, rng).slice(0, Math.min(pairs, 3));
  const cards: ToddlerCard[] = chosen.flatMap((p) => [
    { key: p.id + ':saint', pairId: p.id, side: 'saint' as const, picture: '😇', label: p.saint },
    { key: p.id + ':picture', pairId: p.id, side: 'picture' as const, picture: p.picture, label: p.word },
  ]);
  return shuffle(cards, rng);
}

export function toddlerIsMatch(a: ToddlerCard, b: ToddlerCard): boolean {
  return a.pairId === b.pairId && a.side !== b.side;
}

export type ToddlerStep = { picture: string; text: string };
export type ToddlerStory = { id: string; title: string; steps: [ToddlerStep, ToddlerStep, ToddlerStep] };

/** Three-step Bible stories: beginning, middle, end. Every sentence is 8 words or fewer. */
export const TODDLER_STORIES: ToddlerStory[] = [
  { id: 'creation', title: 'God makes the world', steps: [{ picture: '🌑', text: 'It was dark.' }, { picture: '☀️', text: 'God made light.' }, { picture: '🐘', text: 'God made animals and people.' }] },
  { id: 'noah', title: 'Noah’s big boat', steps: [{ picture: '🔨', text: 'Noah builds a big boat.' }, { picture: '🦒', text: 'Animals go in, two by two.' }, { picture: '🌈', text: 'God sends a rainbow.' }] },
  { id: 'jonah', title: 'Jonah and the big fish', steps: [{ picture: '⛵', text: 'Jonah sails away from God.' }, { picture: '🐋', text: 'A big fish swallows Jonah.' }, { picture: '🙏', text: 'Jonah says sorry to God.' }] },
  { id: 'david', title: 'David and the giant', steps: [{ picture: '🐑', text: 'David looks after sheep.' }, { picture: '🪨', text: 'David throws one small stone.' }, { picture: '🎉', text: 'God helps David win.' }] },
  { id: 'christmas', title: 'Baby Jesus is born', steps: [{ picture: '🫏', text: 'Mary and Joseph travel far.' }, { picture: '👶', text: 'Baby Jesus is born.' }, { picture: '⭐', text: 'Shepherds come to see Him.' }] },
  { id: 'loaves', title: 'Bread for everyone', steps: [{ picture: '👥', text: 'Lots of hungry people come.' }, { picture: '🍞', text: 'A boy shares bread and fish.' }, { picture: '😋', text: 'Jesus feeds everyone.' }] },
  { id: 'storm', title: 'Jesus calms the storm', steps: [{ picture: '🚣', text: 'Jesus and friends get in a boat.' }, { picture: '🌊', text: 'A big storm comes.' }, { picture: '😌', text: 'Jesus says, “Be still.”' }] },
  { id: 'sheep', title: 'The lost sheep', steps: [{ picture: '🐑', text: 'One little sheep gets lost.' }, { picture: '🔦', text: 'The shepherd looks everywhere.' }, { picture: '🤗', text: 'He carries it home, happy.' }] },
  { id: 'easter', title: 'Jesus is alive', steps: [{ picture: '✝️', text: 'Jesus dies on the cross.' }, { picture: '🪨', text: 'The tomb stone is rolled away.' }, { picture: '🌅', text: 'Jesus is alive again!' }] },
  { id: 'zacchaeus', title: 'Zacchaeus in the tree', steps: [{ picture: '🌳', text: 'Small Zacchaeus climbs a tree.' }, { picture: '👋', text: 'Jesus says, “Come down!”' }, { picture: '🍽️', text: 'Jesus eats at his house.' }] },
];

export const STEP_NAMES = ['First', 'Next', 'Last'] as const;

export function toddlerStory(rng: Rng): ToddlerStory {
  return TODDLER_STORIES[Math.floor(rng() * TODDLER_STORIES.length) % TODDLER_STORIES.length];
}

/** Tap-to-place: a tile goes in only when it is the next step. A wrong tap gets a gentle nudge, never a penalty. */
export function placeStep(placed: number[], stepIndex: number): { placed: number[]; ok: boolean } {
  if (stepIndex === placed.length) return { placed: [...placed, stepIndex], ok: true };
  return { placed, ok: false };
}

export const CHEERS = ['Well done!', 'Hooray!', 'Super!', 'Brilliant!', 'You did it!'];
export const NUDGES = ['Nearly! Try another one.', 'Good try! Look at the picture.', 'Almost! Have another go.'];

export function wordCount(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}
