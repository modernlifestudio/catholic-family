/**
 * Wave 4: gives the 2-4, 5-7 and 8-11 quizzes their own questions.
 * The old shared questions stay only in 8-11; 2-4 and 5-7 lose any prompt another band also asks.
 * Then each band gets its own written question per theme (content/quiz-bank/young-*.txt). Idempotent.
 */
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const dir = path.join(root, 'content', 'content', 'quizzes');
const bands = ['2-4', '5-7', '8-11', '12-14', '15-18'];
const norm = (s) => s.trim().toLowerCase().replace(/[’']/g, "'");
function hash(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) h = Math.imul(h ^ text.charCodeAt(i), 16777619) >>> 0;
  return h;
}
const refsOf = (s) => s.split(';').map((x) => x.trim()).filter(Boolean);
const bank = {};
for (const band of ['2-4', '5-7', '8-11']) {
  bank[band] = fs.readFileSync(path.join(root, 'content/quiz-bank/young-' + band + '.txt'), 'utf8').trim().split('\n').map((line) => {
    const parts = line.split('|');
    if (parts.length !== 7) throw new Error('bad row: ' + line);
    return parts;
  });
}
const files = {};
for (const band of bands) files[band] = fs.readdirSync(path.join(dir, band)).filter((n) => n.endsWith('.json')).map((n) => path.join(dir, band, n));
const load = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));

// Prompts asked outside each band (ignoring Wave 4 additions, which are rebuilt).
const promptsByBand = {};
for (const band of bands) promptsByBand[band] = new Set(files[band].flatMap((f) => load(f).questions.filter((q) => !q.wave4).map((q) => norm(q.prompt))));

let removed = 0;
let added = 0;
for (const band of ['2-4', '5-7', '8-11']) {
  const others = new Set(bands.filter((b) => b !== band && !(band === '8-11' && (b === '2-4' || b === '5-7'))).flatMap((b) => [...promptsByBand[b]]));
  for (const file of files[band]) {
    const data = load(file);
    let questions = data.questions.filter((q) => !q.wave4);
    const before = questions.length;
    if (band !== '8-11') questions = questions.filter((q) => q.wave3 || !others.has(norm(q.prompt)));
    removed += before - questions.length;
    for (const [theme, prompt, correct, w1, w2, explanation, refText] of bank[band]) {
      if (theme !== data.theme) continue;
      const choices = [correct, w1, w2].sort((x, y) => hash(prompt + x) - hash(prompt + y));
      questions.push({ prompt, choices, answer_index: choices.indexOf(correct), type: 'multiple_choice', explanation, refs: refsOf(refText), difficulty: band === '2-4' ? 1 : band === '5-7' ? 1 : 2, wave4: true });
      added += 1;
    }
    data.questions = questions;
    fs.writeFileSync(file, JSON.stringify(data, null, 2) + '\n');
  }
}
// Themes that have two quizzes in a band: the second quiz gets its own question instead of repeating the first.
const extra = fs.readFileSync(path.join(root, 'content/quiz-bank/second-quizzes.txt'), 'utf8').trim().split('\n').map((l) => l.split('|'));
let deduped = 0;
for (const band of bands) {
  const sorted = [...files[band]].sort();
  const firstByTheme = new Map();
  for (const file of sorted) {
    const data = load(file);
    if (!firstByTheme.has(data.theme)) {
      firstByTheme.set(data.theme, new Set(data.questions.map((q) => norm(q.prompt))));
      continue;
    }
    const first = firstByTheme.get(data.theme);
    let questions = data.questions.filter((q) => !(q.wave4 && q.second) && !((q.wave3 || q.wave4) && first.has(norm(q.prompt))));
    for (const row of extra.filter((r) => r[0] === band && r[1] === data.theme)) {
      const [, , prompt, correct, w1, w2, explanation, refText] = row;
      const choices = [correct, w1, w2].sort((x, y) => hash(prompt + x) - hash(prompt + y));
      questions.push({ prompt, choices, answer_index: choices.indexOf(correct), type: 'multiple_choice', explanation, refs: refsOf(refText), difficulty: band === '15-18' ? 3 : band === '12-14' || band === '8-11' ? 2 : 1, wave4: true, second: true });
      added += 1;
    }
    data.questions = questions;
    fs.writeFileSync(file, JSON.stringify(data, null, 2) + '\n');
  }
  // No prompt is asked twice within a band.
  const seen = new Set();
  for (const file of sorted) {
    const data = load(file);
    const kept = data.questions.filter((q) => {
      const p = norm(q.prompt);
      if (seen.has(p)) return false;
      seen.add(p);
      return true;
    });
    if (kept.length !== data.questions.length && kept.length > 0) {
      deduped += data.questions.length - kept.length;
      data.questions = kept;
      fs.writeFileSync(file, JSON.stringify(data, null, 2) + '\n');
    }
  }
}
console.log(JSON.stringify({ removed, added, deduped }));
