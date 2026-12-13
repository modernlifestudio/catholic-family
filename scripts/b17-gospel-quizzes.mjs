// Build 17: dedicated Sunday Gospel quizzes for Cycle A (Year of Matthew) and Cycle C (Year of Luke).
// Usage: node scripts/b17-gospel-quizzes.mjs  -> writes content/content/quizzes/<age>/cycle-a|cycle-c/NN-gospel-<slug>.json
// Source: content/b17/m6/quiz-<cycle>-*.mjs (authored per week) + the week lists in content/b17/m2.
import fs from 'node:fs';
import path from 'node:path';
import A from '../content/b17/m2/gospels-a.mjs';
import c1 from '../content/b17/m2/bible-c-1.mjs';
import c2 from '../content/b17/m2/bible-c-2.mjs';
import c3 from '../content/b17/m2/bible-c-3.mjs';
const WEEKS = { A, C: [...c1, ...c2, ...c3] };
const LABEL = { A: 'Year A', C: 'Year C' };
const BOOK = (ref) => (/^Mt/.test(ref) ? 'Matthew' : /^Mk/.test(ref) ? 'Mark' : /^Lk/.test(ref) ? 'Luke' : /^Jn/.test(ref) ? 'John' : 'Acts of the Apostles');
const verified = new Set(JSON.parse(fs.readFileSync('content/quiz-bank/verified-ccc.json', 'utf8')).paragraphs);
function seeded(seed) { let h = 2166136261; for (const ch of seed) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0; return () => { h = Math.imul(h ^ (h >>> 15), 2246822519) >>> 0; return h / 4294967296; }; }
function shuffle(arr, seed) { const r = seeded(seed); const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function mc(item, n, seed, ref, difficulty) {
  const [prompt, correct, ...rest] = item;
  const extra = rest.filter((x) => typeof x === 'string' && x.startsWith('CCC '));
  const plain = rest.filter((x) => !(typeof x === 'string' && x.startsWith('CCC ')));
  const explanation = plain.pop() + (rest.length && false ? '' : '');
  const wrong = plain.slice(0, n - 1);
  if (wrong.length !== n - 1) throw new Error('needs ' + (n - 1) + ' wrong answers: ' + prompt);
  const ccc = extra.filter((c) => verified.has(Number(c.slice(4)))); // only paragraphs in verified-ccc.json are cited
  const choices = shuffle([correct, ...wrong], seed + prompt);
  return { prompt, choices, answer_index: choices.indexOf(correct), type: 'multiple_choice', explanation: explanation.length < 30 ? explanation + ' You can read it in ' + ref + '.' : explanation, refs: [ref, ...ccc], difficulty, gospel: true };
}
const order = (prompt, items, explanation, ref, difficulty) => ({ prompt, choices: [], answer_index: 0, type: 'order', explanation, refs: [ref], difficulty, gospel: true, order: items });
const match = (prompt, pairs, explanation, ref, difficulty) => ({ prompt, choices: [], answer_index: 0, type: 'match', explanation, refs: [ref], difficulty, gospel: true, pairs });
const out = { A: 0, C: 0 };
for (const cycle of ['A', 'C']) {
  const dir = 'content/b17/m6';
  const files = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.startsWith('quiz-' + cycle.toLowerCase() + '-') && f.endsWith('.mjs')).sort() : [];
  const data = [];
  for (const f of files) data.push(...(await import('../' + dir + '/' + f)).default);
  const weeks = WEEKS[cycle];
  for (const d of data) {
    const wk = weeks[d.w - 1]; if (!wk) throw new Error('bad week ' + d.w);
    const [slug, title, ref] = wk; const L = LABEL[cycle]; const book = BOOK(ref);
    const sameBook = weeks.filter((x, i) => i !== d.w - 1 && BOOK(x[2]) === book && x[2] !== ref).map((x) => x[2]);
    const anyBook = weeks.filter((x, i) => i !== d.w - 1 && BOOK(x[2]) !== book).map((x) => x[2]);
    const otherRefs = [...new Set([...shuffle(sameBook, cycle + slug), ...shuffle(anyBook, cycle + slug + 'x')])].slice(0, 3);
    const otherBooks = ['Matthew', 'Mark', 'Luke', 'John', 'Acts of the Apostles'].filter((b) => b !== book);
    const seed = cycle + d.w;
    const refQ = (prompt, expl, diff) => mc([prompt, ref, ...otherRefs, expl], 4, seed + 'ref' + prompt, ref, diff);
    const bookQ = (prompt, n, expl, diff) => mc([prompt, book, ...shuffle(otherBooks, seed + 'bk' + n).slice(0, n - 1), expl], n, seed + 'book' + n, ref, diff);
    if (d.o.length !== 4 || d.p.length !== 3 || d.e.length !== 4 || d.f.length !== 2 || d.m.length !== 2 || d.t.length !== 2 || d.s.length !== 3) throw new Error('shape ' + cycle + d.w);
    const bands = {
      '2-4': [order('Put the story in order: ' + d.short, d.o.slice(0, 3), 'This is how the Gospel story goes, step by step.', ref, 1), ...d.e.map((x) => mc(x, 3, seed + 'e', ref, 1))],
      '5-7': [order('What happens first, next and last in “' + title + '” (' + L + ')?', d.o, 'Telling the story in order helps us remember what Jesus did and said.', ref, 2), ...d.f.map((x) => mc(x, 3, seed + 'f', ref, 1)), match('Match each one to its part in “' + title + '” (' + L + ').', d.p, 'Each person or thing has its own part in this Gospel.', ref, 2), bookQ('Which book of the Bible tells us “' + title + '” in ' + L + '?', 3, 'This Sunday Gospel comes from the book of ' + book + '.', 1)],
      '8-11': [match('Pair each name or thing with what it does in the ' + L + ' Gospel “' + title + '”.', d.p, 'Matching the people to their actions helps you follow the whole Gospel.', ref, 2), ...d.m.map((x) => mc(x, 4, seed + 'm', ref, 2)), bookQ('Which Gospel writer gives us the ' + L + ' reading “' + title + '”?', 4, 'The reading is from ' + book + ', ' + ref + '.', 2), refQ('Where in the Bible would you look up the ' + L + ' Gospel “' + title + '”?', 'You can find it at ' + ref + '. Look it up in a family Bible and read it together.', 2)],
      '12-14': [...d.t.map((x) => mc(x, 4, seed + 't', ref, 2)), match('Connect each figure or image with its role in this ' + L + ' passage, “' + title + '”.', d.p, 'Each figure carries part of the meaning of the passage.', ref, 2), refQ('Which citation gives the passage read on the ' + L + ' Sunday of “' + title + '”?', 'The Lectionary reading is ' + ref + '.', 3), order('Arrange the key moments of ' + ref + ' (' + L + ') in sequence.', d.o, 'Following the sequence shows how the passage builds to its point.', ref, 2)],
      '15-18': [...d.s.map((x) => mc(x, 4, seed + 's', ref, 3)), refQ('Locate the ' + L + ' Sunday passage known as “' + title + '”: which reference is it?', 'The passage is ' + ref + '; read it in its wider chapter to see the context.', 3), order('Reconstruct the movement of ' + ref + ' in the ' + L + ' Lectionary: what comes first to last?', d.o, 'The order of the passage shows its argument and its turning point.', ref, 3)],
    };
    for (const [age, questions] of Object.entries(bands)) {
      const nn = String(d.w).padStart(2, '0');
      const file = path.join('content/content/quizzes', age, 'cycle-' + cycle.toLowerCase(), nn + '-gospel-' + slug + '.json');
      fs.mkdirSync(path.dirname(file), { recursive: true });
      const quiz = { id: 'quiz-gospel-' + cycle.toLowerCase() + '-' + slug + '-' + age + '-' + d.w, age_group: age, year_cycle: cycle, title: 'Gospel Quiz: ' + title, theme: L + ' Sunday Gospel: ' + title, quiz_type: 'multiple_choice', schema_version: 2, questions, puzzle: null, scripture_refs: [ref], ccc_refs: [...new Set(questions.flatMap((q) => q.refs.filter((r) => r.startsWith('CCC ')).map((r) => r.slice(4))))], sources: ['Sacred Scripture', 'CCC', 'Lectionary for Mass (citations only)'], review_status: 'approved_draft', body: 'Sunday Gospel quiz for ' + L + ', week ' + d.w + ' (' + ref + '), ages ' + age + '.' };
      fs.writeFileSync(file, JSON.stringify(quiz, null, 2) + '\n');
      out[cycle]++;
    }
  }
}
console.log('gospel quizzes written', out);
