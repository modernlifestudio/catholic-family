/**
 * Build 14 Phase A: each quiz gets its own authored questions (content/quiz-bank/phaseA/<band>.txt).
 * Row: slug|prompt|correct;;wrong;;wrong[;;wrong]|explanation|ref; ref
 * Idempotent: earlier phaseA questions are removed before rows are added again.
 */
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const dir = path.join(root, 'content', 'content', 'quizzes');
const bankDir = path.join(root, 'content', 'quiz-bank', 'phaseA');
const bands = ['2-4', '5-7', '8-11', '12-14', '15-18'];
function hash(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) h = Math.imul(h ^ text.charCodeAt(i), 16777619) >>> 0;
  return h;
}
let added = 0;
for (const band of bands) {
  const file = path.join(bankDir, band + '.txt');
  const rows = fs.existsSync(file) ? fs.readFileSync(file, 'utf8').split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('#')) : [];
  const bySlug = new Map();
  for (const line of rows) {
    const parts = line.split('|');
    if (parts.length !== 5) throw new Error(band + ' bad row: ' + line);
    const [slug, prompt, choiceText, explanation, refText] = parts.map((p) => p.trim());
    const choices = choiceText.split(';;').map((c) => c.trim());
    if (choices.length < 3) throw new Error(band + ' too few choices: ' + line);
    const correct = choices[0];
    const shift = hash(prompt) % choices.length;
    const order = choices.map((_, i) => choices[(i + shift) % choices.length]);
    const q = { prompt, choices: order, answer_index: order.indexOf(correct), type: 'multiple_choice', explanation, refs: refText.split(';').map((r) => r.trim()).filter(Boolean), phaseA: true };
    if (!bySlug.has(slug)) bySlug.set(slug, []);
    bySlug.get(slug).push(q);
  }
  const names = fs.readdirSync(path.join(dir, band)).filter((n) => n.endsWith('.json'));
  const known = new Set(names.map((n) => n.replace(/^\d+-/, '').replace(/\.json$/, '')));
  for (const slug of bySlug.keys()) if (!known.has(slug) && !names.some((n) => n.replace(/\.json$/, '') === slug)) throw new Error(band + ' unknown quiz slug ' + slug);
  for (const name of names) {
    const full = path.join(dir, band, name);
    const data = JSON.parse(fs.readFileSync(full, 'utf8'));
    const base = name.replace(/\.json$/, '');
    const extra = bySlug.get(base) ?? bySlug.get(base.replace(/^\d+-/, '')) ?? [];
    data.questions = data.questions.filter((q) => !q.phaseA).concat(extra);
    added += extra.length;
    fs.writeFileSync(full, JSON.stringify(data, null, 2) + '\n');
  }
}
console.log('phaseA questions merged:', added);
