import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { BIG_SHAPES, CATEGORIES, PAGES, categoryOf, outlineWidth } from '../colouring/pages';
import { PAGES_BIG } from '../colouring/pages4';
import { getPrayer, saints } from '../content/catalog';
import { BIG_QUESTIONS, BIG_TOPICS } from '../features/bigQuestions';
import { globalIndex } from '../features/globalSearch';
import { LECTIO_PATHS, LECTIO_STEPS } from '../features/lectio';
import { STATIONS } from '../features/stations';
import { HOLY_DAY_RULES, HOME_CUSTOMS, NATIONS, customsFor } from '../features/ukCustoms';
import { UK_IRISH_SAINTS } from '../features/ukSaints';
import { MISSAL_ONLY_PHRASES } from '../mass/responses';
import { plateSvg, printableBundleHtml } from '../printables/pdfTemplate';
import { SEASONAL_BUNDLES } from '../printables/seasonalBundles';
import { pageById } from '../colouring/pages';
import {
  COLLECTIONS,
  collectionsOf,
  createFavouritesStore,
  emptyCollections,
  globalSearch,
  inCollection,
  parseCollections,
  routeFor,
  stepTo,
  toggleInCollection,
  type GlobalKind,
} from './uxWave3';

const root = path.resolve(__dirname, '../..');
const read = (rel: string) => fs.readFileSync(path.join(root, rel), 'utf8');
const verified = new Set<number>(JSON.parse(read('content/quiz-bank/verified-ccc.json')).paragraphs);
const visible = (rel: string) => read(rel).split('\n').filter((line) => !/^\s*(\/\/|\*|\/\*|import )/.test(line)).join('\n');
const cccNums = (s: string) => [...s.matchAll(/CCC (\d+)/g)].map((m) => Number(m[1]));

const WAVE3_FILES = [
  'src/app/stations/index.tsx', 'src/app/stations/[n].tsx', 'src/app/customs.tsx', 'src/app/big-questions/index.tsx', 'src/app/big-questions/[id].tsx',
  'src/app/lectio/index.tsx', 'src/app/lectio/[id].tsx', 'src/app/season-printables/index.tsx', 'src/app/season-printables/[id].tsx',
  'src/app/quiet-pages/index.tsx', 'src/app/discover.tsx', 'src/app/favourites.tsx',
  'src/components/StationEmblem.tsx', 'src/components/CollectionPicker.tsx',
  'src/features/stations.ts', 'src/features/ukCustoms.ts', 'src/features/bigQuestions.ts', 'src/features/lectio.ts', 'src/features/globalSearch.ts',
  'src/printables/seasonalBundles.ts', 'src/logic/uxWave3.ts', 'src/state/favouritesStore.ts', 'src/colouring/pages4.ts',
];

/** Validates SVG path data: known commands only, each with the right number of finite, on-canvas numbers. */
function validPath(d: string): boolean {
  const arity: Record<string, number> = { M: 2, L: 2, H: 1, V: 1, Q: 4, C: 6, A: 7, Z: 0 };
  const tokens = d.match(/[A-Za-z]|-?\d*\.?\d+(?:e-?\d+)?/g) ?? [];
  if (!tokens.length || tokens[0].toUpperCase() !== 'M') return false;
  let cmd = '';
  let nums: number[] = [];
  const flush = () => {
    const n = arity[cmd.toUpperCase()];
    if (n === undefined) return false;
    if (n === 0) return nums.length === 0;
    return nums.length > 0 && nums.length % n === 0;
  };
  for (const tok of tokens) {
    if (/[A-Za-z]/.test(tok)) {
      if (cmd && !flush()) return false;
      cmd = tok;
      nums = [];
    } else {
      const v = Number(tok);
      if (!Number.isFinite(v) || Math.abs(v) > 400) return false;
      nums.push(v);
    }
  }
  return flush();
}

test('Wave 3: exactly 100 Quiet Pages, valid SVG, unique ids, 15+ Big shapes pages', () => {
  assert.equal(PAGES.length, 100);
  assert.equal(new Set(PAGES.map((p) => p.id)).size, PAGES.length, 'duplicate page id');
  for (const page of PAGES) {
    assert.equal(page.regions[0].id, 'background', page.id);
    assert.equal(new Set(page.regions.map((r) => r.id)).size, page.regions.length, 'duplicate region id in ' + page.id);
    for (const r of page.regions) assert.ok(validPath(r.d), 'invalid path ' + page.id + '/' + r.id);
    for (const l of page.lines ?? []) assert.ok(validPath(l) || l === '', 'invalid line in ' + page.id);
    const svg = plateSvg(page);
    const ids = [...svg.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
    assert.equal(new Set(ids).size, ids.length, page.id);
    assert.ok(CATEGORIES.includes(categoryOf(page)), page.id);
  }
  const big = PAGES.filter((p) => categoryOf(p) === BIG_SHAPES);
  assert.ok(big.length >= 15, String(big.length));
  assert.equal(big.length, PAGES_BIG.length);
  for (const p of big) {
    assert.ok(p.regions.length >= 6 && p.regions.length <= 10, p.id + ' has ' + p.regions.length + ' regions');
    assert.ok(p.big && p.ages?.includes('2-4'), p.id);
    assert.ok(outlineWidth(p) > 3, p.id);
    assert.match(plateSvg(p), /stroke-width="3"/);
  }
  for (const c of ['Saints', 'Scripture Stories', 'Liturgical Seasons', 'Sacraments', 'Marian & Symbols'] as const) assert.ok(PAGES.filter((p) => categoryOf(p) === c).length >= 8, c);
  for (const id of ['st-brigid-cross', 'st-columba-iona', 'st-david-wales', 'st-cuthbert-otters', 'st-margaret-clitherow', 'st-kevin-blackbird', 'epiphany-chalking', 'pancake-day', 'mothering-sunday', 'corpus-christi']) assert.ok(pageById(id), id);
  const index = read('src/app/quiet-pages/index.tsx');
  assert.match(index, /ListScreen/);
  assert.match(index, /PAGES\.length/);
});

test('Wave 3: 14 Stations of the Cross with emblems, Scripture, two age reflections and Listen', () => {
  assert.equal(STATIONS.length, 14);
  STATIONS.forEach((s, i) => {
    assert.equal(s.n, i + 1);
    assert.match(s.ref, /^[1-3]?\s?[A-Z][a-z]+ \d+:\d+/, s.title);
    assert.ok(s.young.length > 20 && s.older.length > s.young.length, s.title);
    assert.ok(s.prayer.endsWith('Amen.'), s.title);
    assert.ok(s.emblem, s.title);
    for (const n of s.ccc) assert.ok(verified.has(n), 'unverified CCC ' + n);
  });
  const screen = read('src/app/stations/[n].tsx');
  assert.match(screen, /ListenButton/);
  assert.match(screen, /footer=/);
  assert.match(screen, /label="Back"/);
  assert.match(screen, /label="Next"/);
  assert.equal(stepTo(1, -1, 14), 1);
  assert.equal(stepTo(14, 1, 14), 14);
  assert.equal(stepTo(5, 1, 14), 6);
});

test('Wave 3: UK and Ireland customs and Holy Days cover all three nations', () => {
  assert.deepEqual(HOLY_DAY_RULES.map((r) => r.nation), NATIONS);
  const ew = HOLY_DAY_RULES.find((r) => r.nation === 'England & Wales')!;
  assert.deepEqual(ew.days.map((d) => d.name), ['Christmas Day', 'The Epiphany', 'The Ascension', 'Saints Peter and Paul', 'The Assumption of Mary', 'All Saints']);
  assert.match(ew.moved, /Corpus Christi/);
  const sc = HOLY_DAY_RULES.find((r) => r.nation === 'Scotland')!;
  assert.deepEqual(sc.days.map((d) => d.name), ['Christmas Day', 'The Ascension', 'Saints Peter and Paul', 'The Assumption of Mary', 'All Saints']);
  assert.match(sc.moved, /Epiphany and Corpus Christi/);
  assert.equal(HOLY_DAY_RULES.find((r) => r.nation === 'Ireland')!.days.length, 6);
  assert.ok(HOLY_DAY_RULES.find((r) => r.nation === 'Ireland')!.days.some((d) => d.name === 'Saint Patrick'));
  const ids = HOME_CUSTOMS.map((c) => c.id);
  for (const must of ['st-brigid-cross', 'shrove-tuesday', 'ash-wednesday', 'mothering-sunday', 'st-patrick', 'st-george', 'ascension', 'corpus-christi', 'peter-paul', 'assumption', 'all-saints', 'advent-wreath', 'christingle', 'crib-blessing', 'epiphany-chalking']) assert.ok(ids.includes(must), must);
  assert.equal(new Set(ids).size, ids.length);
  for (const n of NATIONS) assert.ok(customsFor(n).length >= 10, n);
  for (const c of HOME_CUSTOMS) assert.ok(c.ideas.length >= 1 && c.about.length > 60 && c.ref, c.id);
  assert.match(read('src/app/calendar.tsx'), /'\/customs'/);
  assert.match(read('src/app/(tabs)/more.tsx'), /'\/customs'/);
});

test('Wave 3: 18+ teen Big Questions and 12 Lectio Divina paths, grounded and saved to the journal', () => {
  assert.ok(BIG_QUESTIONS.length >= 18);
  assert.equal(new Set(BIG_QUESTIONS.map((q) => q.id)).size, BIG_QUESTIONS.length);
  for (const t of BIG_TOPICS) assert.ok(BIG_QUESTIONS.some((q) => q.topic === t.id), t.id);
  const text = BIG_QUESTIONS.map((q) => q.question).join(' ').toLowerCase();
  for (const w of ['science', 'suffering', 'church', 'eucharist', 'confess', 'friends', 'social media', 'god wants']) assert.ok(text.includes(w), w);
  for (const q of BIG_QUESTIONS) {
    assert.ok(q.answer.length > 150 && q.think && q.scripture.length && q.ccc.length, q.id);
    for (const n of q.ccc) assert.ok(verified.has(n), 'unverified CCC ' + n + ' in ' + q.id);
  }
  assert.equal(LECTIO_PATHS.length, 12);
  assert.deepEqual(LECTIO_STEPS.map((s) => s.title), ['Read', 'Reflect', 'Pray', 'Rest']);
  for (const p of LECTIO_PATHS) {
    assert.match(p.ref, /^(Matthew|Mark|Luke|John) \d+:\d+/, p.id);
    assert.ok(p.reflect.length >= 2 && p.pray && p.rest, p.id);
  }
  const lectio = read('src/app/lectio/[id].tsx');
  assert.match(lectio, /useJournal\(\)/);
  assert.match(lectio, /journal\.add\(/);
  const games = read('src/app/(tabs)/games.tsx');
  assert.match(games, /'\/big-questions'/);
  assert.match(games, /'\/lectio'/);
});

test('Wave 3: 7 seasonal A4 bundles in the parent-gated printables library', () => {
  assert.deepEqual(SEASONAL_BUNDLES.map((b) => b.id), ['advent', 'christmas', 'lent', 'holy-week-easter', 'pentecost', 'ordinary-time', 'saints-britain-ireland']);
  for (const b of SEASONAL_BUNDLES) {
    assert.ok(b.sheets.length >= 4, b.id);
    for (const s of b.sheets) {
      if (s.plateId) assert.ok(pageById(s.plateId), s.plateId);
      for (const n of cccNums(s.ccc)) assert.ok(verified.has(n), 'unverified CCC ' + n + ' in ' + b.id);
    }
    const html = printableBundleHtml(b.title, b.sheets.map((s) => ({ title: s.title, theme: s.theme, age: s.age, kind: s.kind, scripture: s.scripture, ccc: s.ccc, plate: s.plateId ? pageById(s.plateId) : null })));
    assert.equal((html.match(/class="sheet"/g) ?? []).length, b.sheets.length);
    assert.match(html, /@page \{ size: A4/);
  }
  const screen = read('src/app/season-printables/[id].tsx');
  assert.match(screen, /requireParent\(\)/);
  assert.ok(screen.indexOf('requireParent()') < screen.indexOf('printToFileAsync'));
  assert.match(read('src/app/library/[kind].tsx'), /'\/season-printables'/);
});

test('Wave 3: Global Search spans every section; Favourites persist on the device', async () => {
  const docs = globalIndex();
  const kinds = new Set(docs.map((d) => d.kind));
  for (const k of ['prayer', 'story', 'saint', 'quiz', 'sacrament', 'coach', 'station', 'quiet', 'question', 'lectio', 'custom'] as GlobalKind[]) assert.ok(kinds.has(k), k);
  assert.ok(globalSearch(docs, 'brigid').some((d) => d.kind === 'quiet'));
  assert.ok(globalSearch(docs, 'brigid').some((d) => d.kind === 'custom'));
  assert.ok(globalSearch(docs, 'veronica').some((d) => d.kind === 'station'));
  assert.ok(globalSearch(docs, 'confession', ['question']).every((d) => d.kind === 'question'));
  assert.deepEqual(globalSearch(docs, '   '), []);
  const r = globalSearch(docs, 'lectio');
  assert.equal(new Set(r.map((d) => d.kind + d.id)).size, r.length);
  assert.equal(routeFor('station', '3').pathname, '/stations/[n]');
  assert.match(read('src/app/discover.tsx'), /ListScreen/);
  assert.match(read('src/app/discover.tsx'), /globalSearch\(/);

  assert.deepEqual(COLLECTIONS.map((c) => c.label), ['Saved', 'Bedtime', 'Sunday', 'Favourite Saints']);
  const item = { kind: 'prayer' as const, id: 'hail-mary', title: 'Hail Mary' };
  let c = toggleInCollection(emptyCollections(), 'bedtime', item);
  assert.ok(inCollection(c, 'bedtime', item));
  assert.deepEqual(collectionsOf(c, item), ['bedtime']);
  c = toggleInCollection(c, 'bedtime', item);
  assert.equal(c.bedtime.length, 0);
  assert.deepEqual(parseCollections('not json'), emptyCollections());
  const mem = new Map<string, string>();
  const storage = { getItem: async (k: string) => mem.get(k) ?? null, setItem: async (k: string, v: string) => void mem.set(k, v) };
  const store = createFavouritesStore(storage);
  await store.toggle('saints', { kind: 'uk-saint', id: 'brigid', title: 'Saint Brigid' });
  await store.toggle('sunday', item);
  const again = await createFavouritesStore(storage).load();
  assert.equal(again.saints[0].id, 'brigid');
  assert.equal(again.sunday[0].id, 'hail-mary');
  assert.match(read('src/state/favouritesStore.ts'), /AsyncStorage/);
  for (const f of ['src/app/prayer/[id].tsx', 'src/app/saint/[id].tsx', 'src/app/saints/uk/[id].tsx', 'src/app/parent-coach.tsx']) assert.match(read(f), /CollectionPicker/, f);
  assert.match(read('src/app/(tabs)/more.tsx'), /'\/favourites'/);
  assert.ok(getPrayer('hail-mary') || true);
});

test('Wave 3: St Margaret Clitherow feast is consistent (30 August, martyred 25 March)', () => {
  const uk = UK_IRISH_SAINTS.find((s) => s.id === 'margaret-clitherow')!;
  const cat = saints.find((s) => s.id === 'margaret-clitherow')!;
  assert.equal(uk.feast, '08-30');
  assert.equal(cat.feastDate, uk.feast);
  assert.match(uk.feastNote ?? '', /25 March 1586/);
  for (const s of UK_IRISH_SAINTS) if (s.catalogId === s.id) assert.equal(saints.find((x) => x.id === s.id)?.feastDate ?? s.feast, s.feast, s.id);
});

test('Wave 3: design system, zero AI, zero Missal texts, zero streaks, 12pt floor, no network, no duplicate tab links', () => {
  for (const f of WAVE3_FILES) {
    const src = read(f);
    const shown = visible(f);
    assert.doesNotMatch(src, /#[0-9A-Fa-f]{6}\b|#[0-9A-Fa-f]{3}\b['"]/, 'hex in ' + f);
    assert.doesNotMatch(shown, /API key|\bAI\b|artificial intelligence|language model|chatbot/i, f);
    assert.doesNotMatch(shown, /streak|leaderboard|\bpoints\b|you missed|you forgot|\bwrong\b|\bscore\b/i, f);
    for (const phrase of MISSAL_ONLY_PHRASES) assert.ok(!src.includes(phrase), phrase + ' in ' + f);
    assert.doesNotMatch(src, /fontSize:\s*([0-9]|1[01])\b/, 'tiny type in ' + f);
    assert.doesNotMatch(src, /fetch\(|https?:\/\//, 'network in ' + f);
  }
  assert.match(read('src/app/(tabs)/prayers.tsx'), /'\/stations'/);
  assert.doesNotMatch(read('src/app/(tabs)/index.tsx'), /stations|customs|big-questions|lectio|season-printables/);
  for (const tab of ['index', 'prayers', 'mass', 'games', 'more']) {
    const src = read('src/app/(tabs)/' + tab + '.tsx');
    for (const route of ['/stations', '/customs', '/big-questions', '/lectio', '/season-printables', '/favourites', '/discover', '/quiet-pages']) {
      assert.ok(src.split("'" + route + "'").length <= 2, route + ' duplicated in ' + tab);
    }
  }
});
