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

function cluesFor(saint: Saint, age: AgeBand): string[] {
  const care = saint.patronage.length
    ? `People ask this saint’s prayers for ${saint.patronage.slice(0, age === '2-4' ? 1 : 3).join(', ')}.`
    : '';
  if (age === '2-4') {
    return [care, saint.feastDate ? `The feast day is ${formatFeastDate(saint.feastDate)}.` : ''].filter(Boolean);
  }
  if (age === '5-7') {
    return [care, saint.role.trim() ? `The Church’s calendar remembers this saint as ${saint.role.trim()}.` : ''].filter(Boolean);
  }
  const clues: string[] = [];
  if (saint.role.trim()) clues.push(`Remembered in the Church’s calendar as ${saint.role.trim()}.`);
  if (saint.feastDate) clues.push(`Feast day: ${formatFeastDate(saint.feastDate)}.`);
  if (care) clues.push(care);
  if (age === '15-18') clues.push('Use these calendar facts. Do not invent a biography.');
  return clues;
}

export function choiceCount(age: AgeBand): number {
  if (age === '2-4') return 2;
  if (age === '5-7') return 3;
  return 4;
}

export function whoAmIRound(saints: Saint[], age: AgeBand, rng: Rng): WhoAmIRound | null {
  const usable = saints.filter((saint) => cluesFor(saint, age).length >= 2);
  if (usable.length < 2) return null;
  const saint = pick(usable, rng);
  const others = shuffle(
    usable.filter((item) => item.id !== saint.id),
    rng,
  ).slice(0, choiceCount(age) - 1);
  return {
    saintId: saint.id,
    name: saint.name,
    clues: cluesFor(saint, age),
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

export type CitationRound = { prompt: string; choices: string[]; answer: string };

export function citationRound(quizzes: Quiz[], rng: Rng): CitationRound | null {
  const usable = quizzes.filter((quiz) => quiz.scriptureRefs[0]);
  if (usable.length < 4) return null;
  const quiz = pick(usable, rng);
  const answer = quiz.scriptureRefs[0];
  const distractors = shuffle(
    usable.filter((item) => item.scriptureRefs[0] && item.scriptureRefs[0] !== answer).map((item) => item.scriptureRefs[0]),
    rng,
  ).slice(0, 3);
  return {
    prompt: `Which citation does this library attach to “${quiz.theme}”? The verse is not printed here.`,
    choices: shuffle([answer, ...distractors], rng),
    answer,
  };
}

export const MASS_PARTS = ['Introductory Rites', 'Liturgy of the Word', 'Liturgy of the Eucharist', 'Concluding Rites'];

export function massOrderIsCorrect(items: string[]): boolean {
  return items.every((item, index) => item === MASS_PARTS[index]);
}


/** The Mass step by step, in the Roman Rite's order. Names and descriptions are our own words, not Missal text. */
export type MassStep = { step: string; part: string; what: string };
export const MASS_STEPS: MassStep[] = [
  { step: 'Entrance procession', part: 'Introductory Rites', what: 'The priest and servers come to the altar while everyone sings. The priest kisses the altar.' },
  { step: 'Sign of the Cross and greeting', part: 'Introductory Rites', what: 'We begin in the name of the Trinity, and the priest greets the people gathered.' },
  { step: 'Penitential Act', part: 'Introductory Rites', what: 'We remember our sins together and ask for God’s mercy before we listen to him.' },
  { step: 'Gloria', part: 'Introductory Rites', what: 'An ancient hymn of praise, sung on Sundays and feasts, but not in Advent or Lent.' },
  { step: 'Collect', part: 'Introductory Rites', what: 'The priest gathers everyone’s silent prayers into one prayer for the day.' },
  { step: 'First Reading', part: 'Liturgy of the Word', what: 'Usually from the Old Testament. It often links to the Gospel of the day.' },
  { step: 'Responsorial Psalm', part: 'Liturgy of the Word', what: 'A psalm sung or said, with a short response that everyone repeats.' },
  { step: 'Second Reading', part: 'Liturgy of the Word', what: 'On Sundays and solemnities, usually from a letter of an apostle.' },
  { step: 'Gospel Acclamation', part: 'Liturgy of the Word', what: 'We stand and sing Alleluia (another acclamation in Lent) to welcome the Gospel.' },
  { step: 'Gospel', part: 'Liturgy of the Word', what: 'A priest or deacon reads the words and deeds of Jesus. We trace small crosses on forehead, lips and heart.' },
  { step: 'Homily', part: 'Liturgy of the Word', what: 'The priest or deacon explains the readings and how to live them this week.' },
  { step: 'Profession of Faith', part: 'Liturgy of the Word', what: 'On Sundays and solemnities we say the Creed together: what the whole Church believes.' },
  { step: 'Universal Prayer', part: 'Liturgy of the Word', what: 'We pray for the Church, the world, people in need and our own parish.' },
  { step: 'Preparation of the gifts', part: 'Liturgy of the Eucharist', what: 'Bread and wine are brought to the altar, and the collection is taken.' },
  { step: 'Prayer over the Offerings', part: 'Liturgy of the Eucharist', what: 'The priest asks God to accept the gifts and our own lives with them.' },
  { step: 'Eucharistic Prayer', part: 'Liturgy of the Eucharist', what: 'The great prayer of thanks. At the consecration the bread and wine become the Body and Blood of Christ. It ends with the Great Amen.' },
  { step: 'The Lord’s Prayer', part: 'Liturgy of the Eucharist', what: 'We pray the Our Father together, the prayer Jesus taught.' },
  { step: 'Sign of Peace', part: 'Liturgy of the Eucharist', what: 'We offer one another a sign of Christ’s peace before Communion.' },
  { step: 'Breaking of the Bread', part: 'Liturgy of the Eucharist', what: 'The priest breaks the Host while we sing the Lamb of God.' },
  { step: 'Communion', part: 'Liturgy of the Eucharist', what: 'We receive Jesus, or come forward for a blessing, then pray quietly.' },
  { step: 'Prayer after Communion', part: 'Liturgy of the Eucharist', what: 'The priest prays that Communion will bear fruit in our lives.' },
  { step: 'Final blessing', part: 'Concluding Rites', what: 'The priest blesses everyone in the name of the Trinity.' },
  { step: 'Dismissal', part: 'Concluding Rites', what: 'We are sent out to live the Mass at home, school and work.' },
];

/** How many steps a detailed round asks a child to order. Calm: no timer, no score. */
export function massStepCount(age: AgeBand): number {
  return { '2-4': 3, '5-7': 4, '8-11': 5, '12-14': 6, '15-18': 7 }[age];
}

/** A run of consecutive Mass steps, shuffled. Each round starts somewhere new, so the whole Mass gets covered over a session. */
export function massStepRound(age: AgeBand, rng: Rng, start?: number): MassStep[] {
  const count = massStepCount(age);
  const max = MASS_STEPS.length - count;
  const from = start === undefined ? Math.floor(rng() * (max + 1)) : Math.max(0, Math.min(max, start));
  const run = MASS_STEPS.slice(from, from + count);
  let mixed = shuffle(run, rng);
  for (let tries = 0; tries < 5 && mixed.every((s, i) => s === run[i]); tries++) mixed = shuffle(run, rng);
  return mixed;
}

export function massStepsInOrder(items: MassStep[]): boolean {
  const idx = items.map((s) => MASS_STEPS.indexOf(s));
  return idx.every((n, i) => n >= 0 && (i === 0 || n === idx[i - 1] + 1));
}

export type VirtueChoice = { label: string; fit: boolean };

export type VirtueScene = {
  prompt: string;
  choices: VirtueChoice[];
  note: string;
};

const VIRTUE_SCENES: { test: RegExp; young: VirtueScene; older: VirtueScene }[] = [
  {
    test: /charity|love|kind|mercy/i,
    young: {
      prompt: 'Someone at the table is left out of the talk. What fits charity?',
      choices: [
        { label: 'Draw them in, without announcing that you are being good.', fit: true },
        { label: 'Laugh so you stay with the louder group.', fit: false },
        { label: 'Wait until an adult fixes it.', fit: false },
      ],
      note: 'Charity here is a concrete act, not a speech about being kind.',
    },
    older: {
      prompt: 'A classmate is being mocked in a chat you are in. What fits charity?',
      choices: [
        { label: 'Refuse the joke in the chat, and speak to the person later in private.', fit: true },
        { label: 'Stay silent so the pile-on moves on.', fit: false },
        { label: 'Post a long correction so everyone sees your virtue.', fit: false },
      ],
      note: 'Charity is not a performance and not a shrug.',
    },
  },
  {
    test: /hope/i,
    young: {
      prompt: 'The plan for the day fell apart. What fits hope?',
      choices: [
        { label: 'Name one small good thing still possible before night.', fit: true },
        { label: 'Decide the whole day is ruined.', fit: false },
        { label: 'Pretend nothing went wrong.', fit: false },
      ],
      note: 'Hope looks for a real next step, not a mood.',
    },
    older: {
      prompt: 'A result you worked for did not come. What fits hope?',
      choices: [
        { label: 'Grieve it honestly, then ask what faithfulness looks like next week.', fit: true },
        { label: 'Call the effort pointless and drop the practice.', fit: false },
        { label: 'Tell yourself you did not care.', fit: false },
      ],
      note: 'Hope can tell the truth about a loss without quitting the good.',
    },
  },
  {
    test: /justice|truth/i,
    young: {
      prompt: 'You broke something and no one saw. What fits justice?',
      choices: [
        { label: 'Tell the person whose thing it was.', fit: true },
        { label: 'Hide the pieces.', fit: false },
        { label: 'Blame a younger sibling.', fit: false },
      ],
      note: 'Justice gives back the truth that was taken.',
    },
    older: {
      prompt: 'You were credited for work a friend did. What fits justice?',
      choices: [
        { label: 'Correct the record, even if it costs the credit.', fit: true },
        { label: 'Say nothing unless someone asks.', fit: false },
        { label: 'Thank them in private and keep the public credit.', fit: false },
      ],
      note: 'Justice is not only avoiding a lie. It is also not keeping what is not yours.',
    },
  },
];

const MORE_SCENES: { test: RegExp; young: VirtueScene; older: VirtueScene }[] = [
  {
    test: /gentle|meek/i,
    young: {
      prompt: 'A smaller child takes your toy. What fits gentleness?',
      choices: [
        { label: 'Let them hold it, and ask for a turn in a quiet voice.', fit: true },
        { label: 'Grab it back and shout.', fit: false },
        { label: 'Hide it so they cry.', fit: false },
      ],
      note: 'Gentleness keeps the toy and the child.',
    },
    older: {
      prompt: 'Someone is wrong in a group you are in, and you can answer. What fits meekness?',
      choices: [
        { label: 'Correct the fact in a few words, without the insult.', fit: true },
        { label: 'Pile on so they learn.', fit: false },
        { label: 'Let the insult stand because it is popular.', fit: false },
      ],
      note: 'Meekness is not silence, and it is not a performance.',
    },
  },
  {
    test: /faith/i,
    young: {
      prompt: 'A story about Jesus is hard to picture. What fits faith?',
      choices: [
        { label: 'Ask a parent to tell it again from the Bible story.', fit: true },
        { label: 'Say it is only a cartoon.', fit: false },
        { label: 'Make up a new ending.', fit: false },
      ],
      note: 'Faith asks to hear what the Church tells, not to invent it.',
    },
    older: {
      prompt: 'A friend says you should drop a teaching you cannot yet explain. What fits faith?',
      choices: [
        { label: 'Keep the teaching, and look up the citation before you argue.', fit: true },
        { label: 'Drop it until it feels obvious.', fit: false },
        { label: 'Invent an easier version for the chat.', fit: false },
      ],
      note: 'Faith seeks understanding. It does not start by editing the doctrine.',
    },
  },
  {
    test: /prudenc/i,
    young: {
      prompt: 'You want to cross the road before a parent says so. What fits prudence?',
      choices: [
        { label: 'Wait, and look with them.', fit: true },
        { label: 'Run because you are late.', fit: false },
        { label: 'Close your eyes and go.', fit: false },
      ],
      note: 'Prudence looks before it moves.',
    },
    older: {
      prompt: 'A plan is popular and you have not checked the consequence. What fits prudence?',
      choices: [
        { label: 'Ask what it will cost, then decide.', fit: true },
        { label: 'Join so you are not the last.', fit: false },
        { label: 'Refuse every plan on principle.', fit: false },
      ],
      note: 'Prudence is a decision after you have looked, not a delay forever.',
    },
  },
  {
    test: /fortitud|courage|brave/i,
    young: {
      prompt: 'You are scared to tell the truth about a broken cup. What fits fortitude?',
      choices: [
        { label: 'Tell the adult, even with a shaky voice.', fit: true },
        { label: 'Wait until someone else is blamed.', fit: false },
        { label: 'Hide the pieces.', fit: false },
      ],
      note: 'Fortitude tells the truth while you are still afraid.',
    },
    older: {
      prompt: 'Telling the truth will cost you the group’s approval. What fits fortitude?',
      choices: [
        { label: 'Say it once, plainly, and stay.', fit: true },
        { label: 'Wait until it costs nothing.', fit: false },
        { label: 'Say it as an insult so you win the room.', fit: false },
      ],
      note: 'Fortitude is steady. It is not a speech about being brave.',
    },
  },
  {
    test: /temperan|moderat/i,
    young: {
      prompt: 'The sweets are open and nobody is counting. What fits temperance?',
      choices: [
        { label: 'Take the one you were offered.', fit: true },
        { label: 'Take a handful because you can.', fit: false },
        { label: 'Say you hate sweets and sulk.', fit: false },
      ],
      note: 'Temperance enjoys the good thing in the right amount.',
    },
    older: {
      prompt: 'You can keep scrolling, or stop while the work is still unfinished. What fits temperance?',
      choices: [
        { label: 'Stop at the time you already chose.', fit: true },
        { label: 'Keep going and call it rest.', fit: false },
        { label: 'Announce a ban you will not keep.', fit: false },
      ],
      note: 'Temperance is a limit you keep, not a speech about limits.',
    },
  },
];

const FALLBACK_SCENE: { young: VirtueScene; older: VirtueScene } = {
  young: {
    prompt: 'You can do the easy thing or the faithful thing, and only one person would know.',
    choices: [
      { label: 'Do the faithful thing once, without a speech.', fit: true },
      { label: 'Do the easy thing and explain it later.', fit: false },
      { label: 'Do neither and feel bad.', fit: false },
    ],
    note: 'The virtue in this week’s lesson is a practice, not a feeling.',
  },
  older: {
    prompt: 'A faithful choice will be misunderstood by people whose opinion you want.',
    choices: [
      { label: 'Make the choice and let the explanation be short.', fit: true },
      { label: 'Wait until it costs nothing.', fit: false },
      { label: 'Do it loudly so the misunderstanding cannot stick.', fit: false },
    ],
    note: 'Fortitude and prudence both refuse a performance.',
  },
};

export function virtueScene(age: AgeBand, virtueTitle: string): VirtueScene {
  const older = age === '15-18' || age === '12-14';
  const found = [...VIRTUE_SCENES, ...MORE_SCENES].find((scene) => scene.test.test(virtueTitle)) ?? FALLBACK_SCENE;
  return older ? found.older : found.young;
}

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
