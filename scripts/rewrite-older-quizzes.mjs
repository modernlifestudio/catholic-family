/**
 * Rebuilds ages 12–14 and 15–18 from the 5–7 questions so the taught
 * answer stays the same, while the prompt, the task, and the wrong
 * answers change. Drops joke choices. Adds a citation question only
 * when the quiz already names a scripture reference. A Catechism
 * question is added only when the reference is not the generic "26".
 * Ages 8–11 keep their prompts and lose joke choices.
 */
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const dir = path.join(root, 'content', 'content', 'quizzes');

const WEAK =
  /guess with no appeal|feels kindest|made up for this quiz|homily instead of the proclaimed|whatever a friend insists|private sign treated|skipping the sacrament the question|cancelled the gospel|another answer that this library|hollow|made fun of|^hungry$|halloween|shopping|sleeping in|video games|sports scores|^sports$|phone book|^nowhere$|^recipes$|^scores$|^gossip$|^ads$|july 4|october 31|february 14|feb 14|went on a trip|wrote a book|became an angel|^summer$|only school|^math$|^caesar$|^goodbye$|^maybe$|^never$|^popes$|^invisible$|only a parent|only a saint|^a coach$|a judge only|^a king$|^not real$|^unrelated$|charge money|forget us|^compete$|^moon$|^star$|^fish$|old \/ new|bulletin|songs \/ announcements/i;

const NUMBER_WORDS = ['One', 'Two', 'Three', 'Four', 'Five', 'Seven', 'Ten', 'Twelve', '40', '50'];
const ONE_WORD = ['Peace', 'Creed', 'Gloria', 'Amen', 'Psalm', 'Homily', 'Water', 'Candle'];
const NOUNS = ['a mood', 'a talent', 'a preference', 'a slogan', 'a rumour', 'a custom'];
const SHORT_WRONG = ['invented', 'guessed', 'withheld', 'imagined', 'denied', 'postponed'];
const SERIOUS = [
  'a symbol with no further meaning',
  'optional for Catholics',
  'the Father alone',
  'only a feeling, with no act',
  'a parish custom with no doctrine behind it',
  'three gods, rather than one God',
];
const JOKE_WORDS = new Set([
  'joked', 'jokes', 'joke', 'sport', 'sports', 'app', 'apps', 'tax', 'taxes', 'coffee', 'donut', 'donuts',
  'moon', 'star', 'fish', 'halloween', 'shopping', 'gossip', 'nowhere', 'caesar', 'math', 'ads', 'scores',
  'recipes', 'weather', 'fame', 'internet', 'hobby', 'robots', 'vacation', 'credits', 'boredom', 'homework',
  'pets', 'phones', 'stadium', 'olympics', 'empire', 'musical', 'party', 'trophy', 'cheer', 'game', 'games',
  'hungry', 'hollow', 'maybe', 'goodbye', 'popes', 'invisible', 'coach',
]);

function hash(text) {
  let value = 2166136261;
  for (let index = 0; index < text.length; index += 1) {
    value ^= text.charCodeAt(index);
    value = Math.imul(value, 16777619);
  }
  return value >>> 0;
}

function rngFrom(seed) {
  let value = seed >>> 0;
  return () => {
    value += 0x6d2b79f5;
    let next = value;
    next = Math.imul(next ^ (next >>> 15), next | 1);
    next ^= next + Math.imul(next ^ (next >>> 7), next | 61);
    return ((next ^ (next >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle(items, seed) {
  const rng = rngFrom(hash(String(seed)));
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(rng() * (index + 1));
    [copy[index], copy[swap]] = [copy[swap], copy[index]];
  }
  return copy;
}

function load(age) {
  const folder = path.join(dir, age);
  return fs
    .readdirSync(folder)
    .filter((name) => name.endsWith('.json'))
    .sort()
    .map((name) => ({
      name,
      quiz: JSON.parse(fs.readFileSync(path.join(folder, name), 'utf8')),
    }));
}

function isWeak(choice) {
  const text = String(choice).trim();
  if (JOKE_WORDS.has(text.toLowerCase())) return true;
  return /hidden forever|never spoken|coffee|donut|video games|phone book|sports scores|weather app|sports trophy|sports cheer|inventor of phones|a sports team|school forever|tax day|tax man|optional sport|just a game|^a game$|^a coach$/i.test(text) || WEAK.test(text);
}

const young = load('5-7');

function fallbackBank(correct) {
  const text = String(correct).trim();
  if (/^(one|two|three|four|five|seven|ten|twelve|\d+)$/i.test(text)) {
    return NUMBER_WORDS.filter((item) => item.toLowerCase() !== text.toLowerCase());
  }
  if (/^[a-z]/u.test(text) && text.endsWith('ed')) return SHORT_WRONG;
  if (/^[a-z]/u.test(text)) return NOUNS;
  if (/^\S+$/u.test(text) && text.length <= 18) return ONE_WORD;
  return SERIOUS;
}

function distractorsFor(correct, preferred) {
  const picked = [];
  const add = (choice) => {
    if (!choice || choice === correct || picked.includes(choice)) return;
    if (isWeak(choice)) return;
    picked.push(choice);
  };
  for (const choice of preferred) add(choice);
  for (const choice of fallbackBank(correct)) add(choice);
  for (const choice of SERIOUS) add(choice);
  return picked.slice(0, 3);
}

function pack(prompt, correct, preferred, seed) {
  const wrong = distractorsFor(correct, preferred, seed);
  const choices = shuffle([correct, ...wrong], `${seed}:pack`);
  return {
    prompt,
    choices,
    answer_index: choices.indexOf(correct),
    type: 'multiple_choice',
  };
}

function classroom(theme, prompt) {
  const text = String(prompt).trim();
  if (text.includes('____')) {
    return `Worksheet on ${theme}. Finish the sentence in the Church’s terms: ${text}`;
  }
  return `Exam question on ${theme}. ${text} Choose the answer you could show a catechist.`;
}

function objection(theme, prompt) {
  const text = String(prompt).trim();
  if (text.includes('____')) {
    return `A classmate calls this a children’s version of ${theme}. Finish it in language you would defend: ${text}`;
  }
  return `A classmate says the children’s answer to this is good enough, and will not look it up. On ${theme}, answer them. ${text}`;
}

function studyNote(age, theme, answer, preferred, seed) {
  const prompt =
    age === '12-14'
      ? `Study note on ${theme}. Which line matches the Church’s teaching?`
      : `You are challenged on ${theme}. Which line would you say, and then be willing to look up?`;
  return pack(prompt, answer, preferred, `${seed}:note`);
}

function citationQuestion(age, theme, own, poolRefs, seed) {
  const wrong = shuffle(
    poolRefs.filter((ref) => ref && ref !== own),
    seed,
  ).slice(0, 3);
  const prompt =
    age === '12-14'
      ? `Which citation does this quiz attach to “${theme}”? The verse stays in the Bible.`
      : `Mass prep. Which citation belongs to “${theme}” in this library? Do not copy the verse.`;
  return pack(prompt, own, wrong, `${seed}:cite`);
}

function cccQuestion(age, theme, own, poolCcc, seed) {
  const wrong = shuffle(
    poolCcc.filter((ref) => ref && ref !== own),
    seed,
  ).slice(0, 3);
  const prompt =
    age === '12-14'
      ? `Which Catechism reference does this library name for “${theme}”? Read it in a book you own.`
      : `Before you argue about “${theme}”, which Catechism reference will you open? This library names one.`;
  return pack(prompt, own, wrong, `${seed}:ccc`);
}

function cleanMiddle(quiz) {
  let changed = false;
  for (const question of quiz.questions || []) {
    const correct = question.choices?.[question.answer_index];
    if (correct == null) continue;
    const used = new Set(question.choices);
    question.choices = question.choices.map((choice, index) => {
      if (index === question.answer_index || !isWeak(choice)) return choice;
      const next = distractorsFor(correct, []).find((item) => !used.has(item));
      if (!next || next === correct) return choice;
      changed = true;
      used.add(next);
      return next;
    });
  }
  return changed;
}

function rebuild(age, source, target, refs, cccs) {
  const theme = target.theme || source.theme;
  const base = (source.questions || []).filter((question) => !/which citation|which catechism/i.test(question.prompt || ''));
  const questions = [];
  base.slice(0, 2).forEach((question, index) => {
    const correct = question.choices?.[question.answer_index];
    if (correct == null) return;
    const prompt = age === '12-14' ? classroom(theme, question.prompt) : objection(theme, question.prompt);
    questions.push(pack(prompt, correct, question.choices, `${target.id}:${index}`));
  });
  const anchor = base[0]?.choices?.[base[0].answer_index];
  if (anchor) questions.push(studyNote(age, theme, anchor, base[0].choices || [], target.id));
  const scripture = (target.scripture_refs || [])[0];
  const ccc = (target.ccc_refs || []).map(String).find((ref) => ref && ref !== '26');
  if (scripture) questions.push(citationQuestion(age, theme, scripture, refs, target.id));
  else if (ccc) questions.push(cccQuestion(age, theme, ccc, cccs, target.id));
  target.questions = questions;
  target.puzzle = null;
  target.quiz_type = 'multiple_choice';
  target.body =
    age === '12-14'
      ? `Worksheet quiz on ${theme} for ages 12–14. The taught answer matches the younger quiz. The task is an exam question, not a colouring page. Citations are named, not quoted.`
      : `Discussion quiz on ${theme} for ages 15–18. The taught answer matches the younger quiz. The task is to answer a challenge. Citations are named, not quoted.`;
}

let middleTouched = 0;
for (const item of load('8-11')) {
  if (!cleanMiddle(item.quiz)) continue;
  fs.writeFileSync(path.join(dir, '8-11', item.name), `${JSON.stringify(item.quiz, null, 2)}\n`);
  middleTouched += 1;
}

let olderTouched = 0;
for (const age of ['12-14', '15-18']) {
  const older = load(age);
  const byName = new Map(older.map((item) => [item.name, item]));
  const refs = [...new Set(older.flatMap((item) => item.quiz.scripture_refs || []))];
  const cccs = [...new Set(older.flatMap((item) => (item.quiz.ccc_refs || []).map(String)).filter((ref) => ref !== '26'))];
  for (const source of young) {
    const target = byName.get(source.name);
    if (!target) continue;
    rebuild(age, source.quiz, target.quiz, refs, cccs);
    fs.writeFileSync(path.join(dir, age, target.name), `${JSON.stringify(target.quiz, null, 2)}\n`);
    olderTouched += 1;
  }
}

console.log({ middleTouched, olderTouched });
