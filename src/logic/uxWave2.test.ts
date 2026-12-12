import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { FAMILY_ROUTINES } from '../features/familyRoutines';
import { I_SPY_ITEMS } from '../features/iSpyMass';
import { NOVENAS } from '../features/novenas';
import { COACH_CATEGORIES, PARENT_QA } from '../features/parentCoachQA';
import { PICTURE_GAMES } from '../features/pictureGames';
import { ROSARY_SETS } from '../features/rosary';
import { SACRAMENT_PATHS } from '../features/sacramentPaths';
import { filterSaints, saintRows } from '../features/saintsBrowser';
import { sundayPrep } from '../features/sundayPrep';
import { UK_IRISH_SAINTS } from '../features/ukSaints';
import { getPrayer, saints } from '../content/catalog';
import { MISSAL_ONLY_PHRASES } from '../mass/responses';
import { defaultLocalFamily, isLocalProfile, linkLocalProfile, LOCAL_PROFILE_KEY, profileLabel } from './localProfile';
import { ONBOARDING_STEPS } from './onboardingSteps';
import { liturgical } from '../theme/tokens';
import {
  formatFeast,
  matchesQuery,
  mysteryForDate,
  nextBead,
  novenaLine,
  novenaNextDay,
  previousBead,
  spottedOn,
  toggleNovenaDay,
  toggleSpy,
} from './uxWave2';

const root = path.resolve(__dirname, '../..');
const read = (rel: string) => fs.readFileSync(path.join(root, rel), 'utf8');
const verified = new Set<number>(JSON.parse(read('content/quiz-bank/verified-ccc.json')).paragraphs);
const visible = (rel: string) =>
  read(rel)
    .split('\n')
    .filter((line) => !/^\s*(\/\/|\*|\/\*|import )/.test(line))
    .join('\n');

const WAVE2_FILES = [
  'src/app/rosary.tsx',
  'src/app/novenas/index.tsx',
  'src/app/novenas/[id].tsx',
  'src/app/routine-player/[id].tsx',
  'src/app/sunday-prep.tsx',
  'src/app/i-spy-mass.tsx',
  'src/app/picture-play/index.tsx',
  'src/app/picture-play/[id].tsx',
  'src/app/saints/index.tsx',
  'src/app/saints/uk/[id].tsx',
  'src/app/sacrament-prep/index.tsx',
  'src/app/sacrament-prep/[id].tsx',
  'src/app/parent-coach.tsx',
  'src/features/rosary.ts',
  'src/features/novenas.ts',
  'src/features/familyRoutines.ts',
  'src/features/iSpyMass.ts',
  'src/features/pictureGames.ts',
  'src/features/sundayPrep.ts',
  'src/features/ukSaints.ts',
  'src/features/saintsBrowser.ts',
  'src/features/sacramentPaths.ts',
  'src/features/parentCoachQA.ts',
  'src/logic/localProfile.ts',
  'src/logic/uxWave2.ts',
  'src/state/wave2Store.ts',
];

test('Wave 2: families start with a local profile; email is optional in Settings', () => {
  const fam = defaultLocalFamily();
  assert.equal(fam.email, '');
  assert.equal(fam.onboarded, true);
  assert.equal(fam.children.length, 1);
  assert.equal(fam.parentName, 'Parent');
  const named = defaultLocalFamily({ parentName: 'Tom', children: [{ displayName: 'Fiorella', ageBand: '2-4' }, { displayName: '  ', ageBand: '5-7' }] });
  assert.equal(named.parentName, 'Tom');
  assert.deepEqual(named.children.map((c) => c.displayName), ['Fiorella']);
  assert.ok(isLocalProfile(LOCAL_PROFILE_KEY));
  assert.equal(profileLabel(LOCAL_PROFILE_KEY), 'Saved on this device');
  const linked = linkLocalProfile({ [LOCAL_PROFILE_KEY]: fam }, 'Parent@Example.com', 'Sophie');
  assert.ok(linked);
  assert.equal(linked.key, 'parent@example.com');
  assert.equal(linked.accounts['parent@example.com'].email, 'parent@example.com');
  assert.equal(linked.accounts['parent@example.com'].parentName, 'Sophie');
  assert.equal(linked.accounts[LOCAL_PROFILE_KEY], undefined);
  assert.equal(linkLocalProfile({ [LOCAL_PROFILE_KEY]: fam, 'a@b.co': fam }, 'a@b.co', 'x'), null);
  assert.equal(linkLocalProfile({ [LOCAL_PROFILE_KEY]: fam }, 'not-an-email', 'x'), null);
  assert.equal(ONBOARDING_STEPS, 4);
  const ob = read('src/app/onboarding.tsx');
  assert.doesNotMatch(ob, /ob_password|ob_email|signUp\(|validatePassword/);
  assert.match(ob, /startLocal\(/);
  assert.match(read('src/app/welcome.tsx'), /startLocal\(\)/);
  const ctx = read('src/state/FamilyContext.tsx');
  assert.match(ctx, /startLocal: async/);
  assert.match(ctx, /linkAccount: async/);
  assert.match(ctx, /isLocalProfile\(email\)\) return;/);
  assert.match(read('src/app/settings.tsx'), /linkAccount\(/);
});

test('Wave 2: Rosary has all 4 mystery sets, 20 decades and the weekday pattern', () => {
  assert.deepEqual(ROSARY_SETS.map((s) => s.id).sort(), ['glorious', 'joyful', 'luminous', 'sorrowful']);
  const decades = ROSARY_SETS.flatMap((s) => s.decades);
  assert.equal(decades.length, 20);
  assert.equal(new Set(decades.map((d) => d.title)).size, 20);
  for (const d of decades) {
    assert.ok(d.young.length > 20 && d.older.length > d.young.length - 40, d.title);
    assert.match(d.ref, /^[1-3]?\s?[A-Z][a-z]+ \d+:\d+/, d.title);
    assert.ok(d.verse && d.fruit, d.title);
  }
  assert.equal(mysteryForDate('2026-12-14'), 'joyful'); // Monday
  assert.equal(mysteryForDate('2026-12-15'), 'sorrowful');
  assert.equal(mysteryForDate('2026-12-16'), 'glorious');
  assert.equal(mysteryForDate('2026-12-17'), 'luminous');
  assert.equal(mysteryForDate('2026-12-18'), 'sorrowful');
  assert.equal(mysteryForDate('2026-12-19'), 'joyful');
  assert.equal(mysteryForDate('2026-12-13'), 'glorious'); // Sunday
  assert.deepEqual(nextBead({ decade: 0, bead: 9 }), { decade: 1, bead: 0 });
  assert.equal(nextBead({ decade: 4, bead: 9 }), 'done');
  assert.deepEqual(previousBead({ decade: 1, bead: 0 }), { decade: 0, bead: 9 });
  assert.deepEqual(previousBead({ decade: 0, bead: 0 }), { decade: 0, bead: 0 });
  assert.match(read('src/app/rosary.tsx'), /ListenButton/);
});

test('Wave 2: 6+ novenas of 9 days, routines resolve to library prayers, progress is gentle', () => {
  assert.ok(NOVENAS.length >= 6);
  for (const n of NOVENAS) {
    assert.equal(n.days.length, 9, n.id);
    n.days.forEach((d, i) => {
      assert.equal(d.day, i + 1);
      for (const field of [d.title, d.ref, d.verse, d.reflection, d.intention, d.prayer]) assert.ok(field.trim().length > 3, n.id + ' ' + d.day);
    });
  }
  let p = toggleNovenaDay({}, 'christmas', 1);
  p = toggleNovenaDay(p, 'christmas', 3);
  assert.deepEqual(p.christmas, [1, 3]);
  assert.equal(novenaNextDay(p, 'christmas'), 2);
  assert.equal(novenaLine(p, 'christmas'), 'Next: Day 2 of 9');
  assert.deepEqual(toggleNovenaDay(p, 'christmas', 10), p);
  assert.deepEqual(toggleNovenaDay(p, 'christmas', 1).christmas, [3]);
  for (let d = 1; d <= 9; d += 1) p = toggleNovenaDay(p, 'x', d);
  assert.equal(novenaNextDay(p, 'x'), null);
  assert.match(read('src/state/wave2Store.ts'), /AsyncStorage/);
  assert.deepEqual(FAMILY_ROUTINES.map((r) => r.id), ['morning', 'mealtime', 'bedtime']);
  for (const r of FAMILY_ROUTINES) for (const s of r.steps) assert.ok(s.prayerId ? getPrayer(s.prayerId) : s.text, r.id + ' ' + s.title);
  assert.match(read('src/app/routine-player/[id].tsx'), /ListenButton/);
  assert.match(read('src/app/novenas/[id].tsx'), /ListenButton/);
});

test('Wave 2: I Spy at Mass is silent, picture-first and never scores', () => {
  assert.ok(I_SPY_ITEMS.length >= 15);
  const ids = I_SPY_ITEMS.map((i) => i.id);
  for (const must of ['altar', 'tabernacle', 'sanctuary-lamp', 'ambo', 'chalice', 'vestments']) assert.ok(ids.includes(must), must);
  assert.equal(new Set(ids).size, ids.length);
  const src = read('src/app/i-spy-mass.tsx');
  assert.doesNotMatch(src, /audio|Listen|expo-speech|expo-haptics|Haptics|Vibration/);
  assert.match(src, /touch\.toddler/);
  assert.doesNotMatch(visible('src/app/i-spy-mass.tsx'), /spotted\.length\s*\+|\/\s*\{I_SPY|score|points/i);
  let s = toggleSpy({ date: '', spotted: [] }, '2026-12-13', 'altar');
  s = toggleSpy(s, '2026-12-13', 'chalice');
  assert.deepEqual(spottedOn(s, '2026-12-13'), ['altar', 'chalice']);
  assert.deepEqual(spottedOn(s, '2026-12-20'), []);
  assert.deepEqual(toggleSpy(s, '2026-12-20', 'ambo').spotted, ['ambo']);
});

test('Wave 2: Sunday prep is age-banded with three drive-home questions and a season tie-in', () => {
  for (const band of ['2-4', '8-11', '15-18'] as const) {
    const prep = sundayPrep({ theme: 'Jesus calms the storm', words: ['storm', 'boat', 'quiet', 'extra'], gospel: 'Mk 4:35-41', season: 'ordinary' as never }, band);
    assert.equal(prep.drive.length, 3);
    assert.equal(prep.listenFor.length, 3);
    assert.match(prep.season, /Ordinary Time/);
  }
  assert.notEqual(sundayPrep({ theme: 't', words: [], gospel: null, season: 'advent' as never }, '2-4').before, sundayPrep({ theme: 't', words: [], gospel: null, season: 'advent' as never }, '15-18').before);
});

test('Wave 2: picture games for 2-7 use big targets and gentle feedback', () => {
  assert.ok(PICTURE_GAMES.length >= 5);
  for (const g of PICTURE_GAMES) {
    if (g.kind === 'choose') {
      assert.ok(g.rounds.length >= 5, g.id);
      for (const r of g.rounds) assert.ok(r.choices.some((c) => c.id === r.answer), g.id + ' ' + r.prompt);
    } else assert.ok((g.pairs ?? []).length >= 4, g.id);
    for (const c of [...g.rounds.flatMap((r) => r.choices), ...(g.pairs ?? [])]) if (c.tone) assert.ok(liturgical[c.tone], c.tone);
  }
  const src = read('src/app/picture-play/[id].tsx');
  assert.match(src, /touch\.toddler/);
  assert.match(src, /ListenButton/);
  assert.doesNotMatch(visible('src/features/pictureGames.ts') + visible('src/app/picture-play/[id].tsx'), /\bwrong\b|\bscore\b|points/i);
});

test('Wave 2: UK and Irish saints are deeply represented and filterable', () => {
  const names = UK_IRISH_SAINTS.map((s) => s.name).join(' | ');
  for (const n of ['George', 'Patrick', 'Brigid', 'Bede', 'Cuthbert', 'Hilda', 'Thomas More', 'Margaret Clitherow', 'Edmund Campion', 'John Henry Newman', 'Margaret of Scotland', 'David', 'Alban', 'Oliver Plunkett']) assert.ok(names.includes(n), n);
  for (const nation of ['England', 'Ireland', 'Scotland', 'Wales']) assert.ok(UK_IRISH_SAINTS.some((s) => s.nation === nation), nation);
  const catalogIds = new Set(saints.map((s) => s.id));
  for (const s of UK_IRISH_SAINTS) {
    assert.match(s.feast, /^(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/, s.id);
    assert.ok(s.young.length > 40 && s.older.length > 80 && s.takeaway && s.ref, s.id);
    if (s.catalogId) assert.ok(catalogIds.has(s.catalogId), 'catalog ' + s.catalogId);
  }
  assert.equal(formatFeast('07-01'), '1 July');
  const rows = saintRows();
  assert.ok(rows.length >= saints.length);
  assert.equal(new Set(rows.map((r) => r.key)).size, rows.length);
  assert.equal(filterSaints(rows, { ukOnly: true }).length, UK_IRISH_SAINTS.length);
  assert.ok(filterSaints(rows, { month: 3, ukOnly: true }).some((r) => r.name === 'Saint Patrick'));
  assert.ok(filterSaints(rows, { theme: 'martyrs' }).length > 5);
  assert.ok(filterSaints(rows, { query: 'plunkett' }).length === 1);
  assert.ok(matchesQuery(['Saint Brigid of Kildare'], 'brigid kildare'));
  assert.match(read('src/app/saints/uk/[id].tsx'), /ListenButton/);
  assert.match(read('src/app/saints/index.tsx'), /ListScreen/);
});

test('Wave 2: four sacrament prep paths, grounded in Scripture and verified CCC', () => {
  assert.deepEqual(SACRAMENT_PATHS.map((p) => p.id), ['baptism', 'reconciliation', 'communion', 'confirmation']);
  for (const p of SACRAMENT_PATHS) {
    assert.ok(p.steps.length >= 6, p.id);
    for (const s of p.steps) {
      assert.ok(s.scripture.length && s.ccc.length && s.practice && s.talk.length, p.id + ' ' + s.title);
      for (const n of s.ccc) assert.ok(verified.has(n), 'unverified CCC ' + n + ' in ' + p.id);
    }
  }
});

test('Wave 2: 60 parent coach Q&As, unique, grounded and in every category', () => {
  assert.equal(PARENT_QA.length, 60);
  assert.equal(new Set(PARENT_QA.map((q) => q.id)).size, 60);
  assert.equal(new Set(PARENT_QA.map((q) => q.question.toLowerCase())).size, 60);
  for (const c of COACH_CATEGORIES) assert.ok(PARENT_QA.filter((q) => q.category === c.id).length >= 6, c.id);
  for (const q of PARENT_QA) {
    assert.ok(q.answer.length > 100, q.id);
    assert.ok(q.scripture.length >= 1 && q.ccc.length >= 1, q.id);
    for (const n of q.ccc) assert.ok(verified.has(n), 'unverified CCC ' + n + ' in ' + q.id);
  }
  assert.match(read('src/app/parent-coach.tsx'), /ListScreen/);
});

test('Wave 2: design system, zero AI, zero Missal texts, zero streaks and guilt', () => {
  for (const f of WAVE2_FILES) {
    const src = read(f);
    const shown = visible(f);
    if (f !== 'src/logic/localProfile.ts') assert.doesNotMatch(src, /#[0-9A-Fa-f]{6}\b|#[0-9A-Fa-f]{3}\b['"]/, 'hex in ' + f);
    assert.doesNotMatch(shown, /API key|\bAI\b|artificial intelligence|language model|chatbot/i, f);
    assert.doesNotMatch(shown, /streak|leaderboard|\bpoints\b|you missed|you forgot|\bwrong\b/i, f);
    for (const phrase of MISSAL_ONLY_PHRASES) assert.ok(!src.includes(phrase), phrase + ' in ' + f);
    assert.doesNotMatch(src, /fontSize:\s*([0-9]|1[01])\b/, 'tiny type in ' + f);
    assert.doesNotMatch(src, /fetch\(|https?:\/\//, 'network in ' + f);
  }
  // Wired into the tabs without touching Home.
  assert.match(read('src/app/(tabs)/prayers.tsx'), /'\/rosary'[\s\S]*'\/novenas'[\s\S]*routine-player/);
  assert.match(read('src/app/(tabs)/mass.tsx'), /'\/sunday-prep'[\s\S]*'\/i-spy-mass'/);
  assert.match(read('src/app/(tabs)/games.tsx'), /'\/picture-play'/);
  assert.match(read('src/app/(tabs)/games.tsx'), /'\/saints'/);
  const more = read('src/app/(tabs)/more.tsx');
  assert.match(more, /'\/parent-coach'/);
  assert.match(more, /'\/sacrament-prep'/);
  assert.doesNotMatch(read('src/app/(tabs)/index.tsx'), /rosary|novenas|sunday-prep|i-spy|picture-play|parent-coach|sacrament-prep/);
  for (const tab of ['prayers', 'mass', 'games', 'more']) {
    const src = read('src/app/(tabs)/' + tab + '.tsx');
    for (const route of ['/rosary', '/novenas', '/sunday-prep', '/i-spy-mass', '/picture-play', '/parent-coach', '/sacrament-prep']) {
      assert.ok(src.split("'" + route + "'").length <= 2, route + ' duplicated in ' + tab);
    }
  }
});
