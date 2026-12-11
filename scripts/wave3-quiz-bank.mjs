/**
 * Wave 3: gives the 12–14 and 15–18 quizzes their own questions.
 * Removes every teen question that repeats a younger band's prompt (or is a topic-labelled copy),
 * then adds the teen bank (content/quiz-bank/teen-bank-*.mjs) and the ordering and matching questions
 * (content/quiz-bank/structured.mjs) with explanations and references. Idempotent.
 */
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const dir = path.join(root, 'content', 'content', 'quizzes');
const bank = [];
for (const i of [1, 2, 3, 4, 5]) bank.push(...(await import(path.join(root, 'content/quiz-bank/teen-bank-' + i + '.mjs'))).default);
const structured = (await import(path.join(root, 'content/quiz-bank/structured.mjs'))).default;

function hash(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) h = Math.imul(h ^ text.charCodeAt(i), 16777619) >>> 0;
  return h;
}
const refsOf = (s) => s.split(';').map((x) => x.trim()).filter(Boolean).map((x, i, all) => (/^\d+$/.test(x) && /^CCC /.test(all[i - 1] ?? '') ? 'CCC ' + x : x));

const youngPrompts = new Set();
for (const band of ['2-4', '5-7', '8-11']) {
  for (const name of fs.readdirSync(path.join(dir, band)).filter((n) => n.endsWith('.json'))) {
    for (const q of JSON.parse(fs.readFileSync(path.join(dir, band, name), 'utf8')).questions) youngPrompts.add(q.prompt.trim().toLowerCase());
  }
}

let removed = 0;
let added = 0;
for (const band of ['2-4', '5-7', '8-11', '12-14', '15-18']) {
  for (const name of fs.readdirSync(path.join(dir, band)).filter((n) => n.endsWith('.json'))) {
    const file = path.join(dir, band, name);
    const data = JSON.parse(fs.readFileSync(file, 'utf8'));
    const theme = data.theme;
    const teen = band === '12-14' || band === '15-18';
    let questions = data.questions.filter((q) => !q.wave3);
    if (teen) {
      const before = questions.length;
      questions = questions.filter((q) => {
        const p = q.prompt.trim().toLowerCase();
        const stripped = p.startsWith(theme.toLowerCase() + ': ') ? p.slice(theme.length + 2) : p;
        return !youngPrompts.has(p) && !youngPrompts.has(stripped);
      });
      removed += before - questions.length;
      const code = band === '12-14' ? 'a' : 'b';
      for (const row of bank.filter((r) => r[0] === theme && r[1] === code)) {
        const [, , prompt, choiceText, explanation, refText] = row;
        const choices = choiceText.split('|');
        const correct = choices[0];
        const order = [...choices].sort((x, y) => hash(prompt + x) - hash(prompt + y));
        questions.push({ prompt, choices: order, answer_index: order.indexOf(correct), type: 'multiple_choice', explanation, refs: refsOf(refText), difficulty: band === '15-18' ? 3 : 2, wave3: true });
        added += 1;
      }
    }
    for (const [sTheme, sBand, type, prompt, items, explanation, refs] of structured) {
      if (sTheme !== theme || sBand !== band) continue;
      const q = { prompt, choices: [], answer_index: 0, type, explanation, refs, difficulty: 2, wave3: true };
      if (type === 'order') q.order = items;
      else q.pairs = items;
      questions.push(q);
      added += 1;
    }
    data.questions = questions;
    fs.writeFileSync(file, JSON.stringify(data, null, 2) + '\n');
  }
}
console.log(JSON.stringify({ removed, added }));
