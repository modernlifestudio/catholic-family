import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { CATEGORIES, PAGES, categoryOf, pagesByCategory } from '../colouring/pages';
import { ALL_COACH, COACH_EXTRA } from '../features/coachExtra';
import { CONFESSION_STEPS, EXAMEN } from '../features/examen';
import { QUIET_ROOM, QUIET_ROOM_SAFETY } from '../features/quietRoom';
import { GIRM_VERIFIED } from '../mass/outline';
import { MISSAL_ONLY_PHRASES, RESPONSES } from '../mass/responses';
import { ROUTE_RULES } from './ageScope';
import { bump, matchCount, memoryPairs, orderCount, packSaints } from './gameDecks';
import { PRAYER_ROLES, assignRoles, leadersOver } from './turns';

type Q = { prompt: string; choices: string[]; answerIndex: number; type?: string; refs?: string[]; explanation?: string; pairs?: string[][]; order?: string[]; wave3?: boolean };
type Quiz = { id: string; ageGroup: string; questions: Q[] };
const root = process.cwd();
const quizzes = JSON.parse(fs.readFileSync(path.join(root, 'src/generated/quizzes.json'), 'utf8')) as Quiz[];
const saints = JSON.parse(fs.readFileSync(path.join(root, 'src/generated/saints.json'), 'utf8'));
const verifiedCcc = new Set<number>(JSON.parse(fs.readFileSync(path.join(root, 'content/quiz-bank/verified-ccc.json'), 'utf8')).paragraphs);
const norm = (s: string) => s.trim().toLowerCase().replace(/[’']/g, "'");
const promptsFor = (bands: string[]) => new Set(quizzes.filter((q) => bands.includes(q.ageGroup)).flatMap((q) => q.questions.map((x) => norm(x.prompt))));

function walk(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    return e.isDirectory() ? (e.name === 'generated' ? [] : walk(p)) : /\.tsx?$/.test(e.name) && !e.name.endsWith('.test.ts') ? [p] : [];
  });
}
const srcFiles = walk(path.join(root, 'src'));

test('teen quizzes share no prompts with younger bands or each other, and carry no topic-prefixed clones', () => {
  const younger = promptsFor(['2-4', '5-7', '8-11']);
  const a = promptsFor(['12-14']);
  const b = promptsFor(['15-18']);
  for (const band of [a, b]) {
    for (const p of band) {
      assert.ok(!younger.has(p), 'teen prompt repeats a younger prompt: ' + p);
      const stripped = p.replace(/^[^:?]{2,60}:\s+/, '');
      assert.ok(!younger.has(stripped), 'topic-prefixed clone: ' + p);
    }
  }
  for (const p of a) assert.ok(!b.has(p), '12-14 and 15-18 share: ' + p);
  for (const quiz of quizzes.filter((q) => q.ageGroup === '12-14' || q.ageGroup === '15-18')) {
    assert.ok(quiz.questions.length >= 1, quiz.id + ' is empty');
  }
});

test('every Wave 3 question has an explanation and only verified CCC references', () => {
  const wave3 = quizzes.flatMap((q) => q.questions).filter((q) => q.wave3);
  assert.ok(wave3.length >= 200, String(wave3.length));
  for (const q of wave3) {
    assert.ok(q.explanation && q.explanation.length > 20, q.prompt);
    assert.ok(q.refs && q.refs.length > 0, q.prompt);
    for (const ref of q.refs ?? []) {
      const m = ref.match(/^CCC (\d+)(?:-(\d+))?/);
      if (m) {
        assert.ok(verifiedCcc.has(Number(m[1])), 'unverified CCC ' + ref);
        if (m[2]) assert.ok(verifiedCcc.has(Number(m[2])), 'unverified CCC ' + ref);
      }
    }
  }
  for (const c of ALL_COACH) for (const n of c.roots.ccc ?? []) assert.ok(c.id && (verifiedCcc.has(n) || !COACH_EXTRA.includes(c)), 'coach CCC ' + n);
});

test('real ordering and matching questions exist and are well formed', () => {
  const all = quizzes.flatMap((q) => q.questions);
  const order = all.filter((q) => q.type === 'order');
  const match = all.filter((q) => q.type === 'match');
  assert.ok(order.length >= 6 && match.length >= 5, order.length + '/' + match.length);
  for (const q of order) assert.ok((q.order?.length ?? 0) >= 3 && new Set(q.order).size === q.order!.length);
  for (const q of match) assert.ok((q.pairs?.length ?? 0) >= 3 && q.pairs!.every((p) => p.length === 2));
});

test('Mass responses carry no Roman Missal (ICEL) translation text', () => {
  for (const file of srcFiles) {
    if (file.endsWith(path.join('mass', 'responses.ts'))) continue;
    const text = fs.readFileSync(file, 'utf8');
    for (const phrase of MISSAL_ONLY_PHRASES) assert.ok(!text.includes(phrase), phrase + ' in ' + file);
  }
  const responses = JSON.stringify(RESPONSES);
  for (const phrase of MISSAL_ONLY_PHRASES) assert.ok(!responses.includes(phrase), phrase);
  assert.ok([43, 82, 134, 274, 346].every((n) => GIRM_VERIFIED.includes(n)));
});

test('Quiet Pages has 40+ pages across all six categories', () => {
  assert.ok(PAGES.length >= 40, String(PAGES.length));
  assert.equal(new Set(PAGES.map((p) => p.id)).size, PAGES.length);
  assert.equal(CATEGORIES.length, 7); // six themes plus Big shapes for ages 2-4
  for (const page of PAGES) assert.ok(CATEGORIES.includes(categoryOf(page.id)), page.id);
  for (const group of pagesByCategory()) assert.ok(group.pages.length >= 3, group.category);
});

test('games: calm levels, packs that fall back, and a saved rotation', () => {
  for (const age of ['2-4', '5-7', '8-11', '12-14', '15-18'] as const) {
    assert.ok(memoryPairs(age, 'gentle') < memoryPairs(age, 'stretch'));
    assert.ok(matchCount(age, 'gentle') <= matchCount(age, 'stretch'));
    assert.ok(orderCount(age, 'gentle') >= 3);
  }
  for (const month of [1, 6, 12]) assert.ok(packSaints(saints, 'this-month', month, 6).length >= 6);
  assert.ok(packSaints(saints, 'patrons-of-family', 1, 4).length >= 4);
  assert.deepEqual(bump(bump({}, 'memory:a'), 'memory:a'), { 'memory:a': 2 });
});

test('examination of conscience is private and never stored or shared', () => {
  for (const file of ['src/app/examen.tsx', 'src/features/examen.ts']) {
    const text = fs.readFileSync(path.join(root, file), 'utf8');
    assert.doesNotMatch(text, /AsyncStorage|setItem|Share|FileSystem|Clipboard|fetch\(|markTask/, file);
  }
  for (const band of ['8-11', '12-14', '15-18', 'parent'] as const) assert.ok(EXAMEN[band].length >= 3);
  assert.equal(CONFESSION_STEPS.length, 5);
  const rule = ROUTE_RULES.examen;
  assert.ok(rule.kind === 'bands' && !rule.bands.includes('2-4') && !rule.bands.includes('5-7'));
});

test('turn-taker rotates fairly', () => {
  const people = ['Mum', 'Ana', 'Ben', 'Cara'];
  const leaders = leadersOver(people, 12);
  for (const p of people) assert.equal(leaders.filter((l) => l === p).length, 3);
  const roles = assignRoles(people, 5);
  assert.equal(roles.length, PRAYER_ROLES.length);
  assert.equal(new Set(roles.map((r) => r.person)).size, 4);
  assert.deepEqual(assignRoles([], 1), []);
});

test('teen Quiet Room is teen-only, points to real people and lists no phone numbers', () => {
  const rule = ROUTE_RULES['quiet-room'];
  assert.ok(rule.kind === 'bands' && rule.bands.join() === '12-14,15-18');
  const text = JSON.stringify(QUIET_ROOM.map((t) => [t.title, t.body, t.prayer])) + QUIET_ROOM_SAFETY + fs.readFileSync(path.join(root, 'src/app/quiet-room.tsx'), 'utf8');
  assert.doesNotMatch(text, /\d{3}[\s-]?\d{3}|\b\d{4,}\b|helpline|hotline/i);
  assert.match(QUIET_ROOM_SAFETY, /trusted adult/);
  assert.equal(QUIET_ROOM.length, 3);
});

test('new Wave 3 copy has no AI wording and no guilt or streak language', () => {
  const files = ['src/app/examen.tsx', 'src/app/turn-taker.tsx', 'src/app/quiet-room.tsx', 'src/features/examen.ts', 'src/features/quietRoom.ts', 'src/features/coachExtra.ts', 'src/logic/gameDecks.ts', 'src/mass/responses.ts', 'src/colouring/pages2.ts'];
  for (const file of files) {
    const text = fs.readFileSync(path.join(root, file), 'utf8');
    assert.doesNotMatch(text, /\bAI\b|artificial intelligence|generated by|streak|you missed|don.t break|shame on/i, file);
  }
});
