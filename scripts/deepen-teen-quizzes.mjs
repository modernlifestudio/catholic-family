/**
 * Removes joke distractors from ages 8–11, 12–14, and 15–18.
 * Ages 12–14 and 15–18 lose word-unscramble puzzles and gain a citation
 * or Catechism question built only from references already on the quizzes.
 */
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const dir = path.join(root, 'content', 'content', 'quizzes');
const OLDER = new Set(['12-14', '15-18']);
const SERIOUS = new Set(['8-11', '12-14', '15-18']);
const JOKE = /coffee|donut|joke|^\s*app\s*$|\btax\b|weather|credits|only thomas|only judas|^none$|^sport$|hidden forever|never spoken|^moon$|^star$|^fish$|songs \/ announcements|old \/ new|bulletin/i;

const POOL = [
  'A guess with no appeal to the Church’s teaching',
  'Only what feels kindest in the moment',
  'A rule made up for this quiz',
  'The homily instead of the proclaimed reading',
  'Whatever a friend insists, without looking it up',
  'A private sign treated as public revelation',
  'Skipping the sacrament the question names',
  'An Old Testament verse used as if it cancelled the Gospel',
];

function seriousWrong(correct, used) {
  const pick = POOL.find((item) => item !== correct && !used.has(item));
  return pick || 'Another answer that this library does not teach';
}

function cleanQuiz(quiz, poolRefs, poolCcc) {
  const age = quiz.age_group;
  if (!SERIOUS.has(age)) return false;
  let changed = false;
  for (const question of quiz.questions || []) {
    const used = new Set(question.choices);
    question.choices = question.choices.map((choice, index) => {
      if (index === question.answer_index) return choice;
      if (!JOKE.test(choice)) return choice;
      changed = true;
      const next = seriousWrong(question.choices[question.answer_index], used);
      used.add(next);
      return next;
    });
  }
  if (!OLDER.has(age)) return changed;
  if (quiz.puzzle) {
    quiz.puzzle = null;
    quiz.quiz_type = 'multiple_choice';
    changed = true;
  }
  const theme = quiz.theme || quiz.title;
  const hasCitation = (quiz.questions || []).some((question) => /which citation|which catechism/i.test(question.prompt));
  if (hasCitation) return changed;
  const ownRef = (quiz.scripture_refs || [])[0];
  if (ownRef) {
    const distractors = poolRefs.filter((ref) => ref !== ownRef).slice(0, 3);
    while (distractors.length < 3) distractors.push(POOL[distractors.length]);
    quiz.questions.push({
      prompt: `Which citation does this library attach to “${theme}”? The verse is not printed here.`,
      choices: [ownRef, ...distractors.slice(0, 3)],
      answer_index: 0,
      type: 'multiple_choice',
    });
    changed = true;
  } else if ((quiz.ccc_refs || [])[0]) {
    const own = String(quiz.ccc_refs[0]);
    const distractors = poolCcc.filter((ref) => ref !== own).slice(0, 3);
    while (distractors.length < 3) distractors.push(String(100 + distractors.length));
    quiz.questions.push({
      prompt: `Which Catechism reference does this library cite for “${theme}”?`,
      choices: [own, ...distractors.slice(0, 3)],
      answer_index: 0,
      type: 'multiple_choice',
    });
    changed = true;
  }
  if (changed) {
    quiz.body = `Quiz on ${theme} for ages ${age}. Citations are named, not quoted.`;
  }
  return changed;
}

let files = 0;
let touched = 0;
for (const age of ['8-11', '12-14', '15-18']) {
  const folder = path.join(dir, age);
  const names = fs.readdirSync(folder).filter((name) => name.endsWith('.json'));
  const loaded = names.map((name) => ({
    name,
    quiz: JSON.parse(fs.readFileSync(path.join(folder, name), 'utf8')),
  }));
  const poolRefs = [...new Set(loaded.flatMap((item) => item.quiz.scripture_refs || []))];
  const poolCcc = [...new Set(loaded.flatMap((item) => (item.quiz.ccc_refs || []).map(String)))];
  for (const item of loaded) {
    files += 1;
    if (!cleanQuiz(item.quiz, poolRefs, poolCcc)) continue;
    fs.writeFileSync(path.join(folder, item.name), `${JSON.stringify(item.quiz, null, 2)}\n`);
    touched += 1;
  }
}
console.log({ files, touched });
