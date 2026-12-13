import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { clearAll, fillRegion, loadFills, saveFills, startState, undo } from '../colouring/engine';
import { PAGES, QUIET_PALETTE } from '../colouring/pages';
import { AGE_BANDS } from '../content/types';
import { MASS_DECODER } from '../features/content';
import { GIRM_VERIFIED, massSteps, type MassDay } from '../mass/outline';
import { modeFor, quietActivityFor, rubricNotes, stepView } from '../mass/view';
import { checkMatch, checkOrder, questionKind, stableShuffle } from './quizTypes';
import { candlePlaces, recordLight, SANCTUARY_COPY, SANCTUARY_KEEP, visibleLights, EMPTY_SANCTUARY } from './sanctuary';
import { christTheKing, yearOfGraceDay } from './yearOfGrace';

const root = path.resolve(import.meta.dirname, '..', '..');
const read = (rel: string) => fs.readFileSync(path.join(root, rel), 'utf8');
const sunday: MassDay = { sunday: true, rank: 'sunday', season: 'ordinary' };

test('Mass Follower: each band gets its own mode and content', () => {
  assert.deepEqual(AGE_BANDS.map(modeFor), ['tracker', 'tracker', 'order', 'full', 'full']);
  assert.deepEqual(AGE_BANDS.map(quietActivityFor), ['colouring', 'colouring', 'colouring', 'reflection', 'reflection']);
  for (const band of AGE_BANDS) {
    const steps = massSteps(sunday, band);
    steps.forEach((_, i) => {
      const view = stepView(sunday, band, i);
      assert.ok(view, band + ' step ' + i);
      if (modeFor(band) === 'tracker') {
        assert.equal(view.responses.length, 0);
        assert.equal(view.decoderIds.length, 0);
        assert.equal(view.showGirm, false);
      }
      if (modeFor(band) === 'order') assert.equal(view.decoderIds.length, 0);
      if (view.showGirm) assert.ok((GIRM_VERIFIED as readonly number[]).includes(view.girm ?? -1));
      for (const id of view.decoderIds) assert.ok(MASS_DECODER.some((d) => d.id === id), id);
    });
    assert.equal(stepView(sunday, band, steps.length), null);
  }
  const gospelTeen = stepView(sunday, '15-18', massSteps(sunday, '15-18').findIndex((s) => s.id === 'gospel'));
  assert.ok(gospelTeen && gospelTeen.responses.length > 0 && gospelTeen.decoderIds.length > 0);
  const gospelMid = stepView(sunday, '8-11', massSteps(sunday, '8-11').findIndex((s) => s.id === 'gospel'));
  assert.ok(gospelMid && gospelMid.responses.length > 0);
  assert.equal(rubricNotes({ sunday: true, rank: 'sunday', season: 'advent' })[0].on, false);
  assert.equal(rubricNotes({ sunday: true, rank: 'sunday', season: 'lent' })[2].label, 'No Alleluia in Lent');
  for (const item of MASS_DECODER) for (const other of item.roots.other ?? []) {
    const m = other.match(/^GIRM (\d+)$/);
    if (m) assert.ok((GIRM_VERIFIED as readonly number[]).includes(Number(m[1])), other);
  }
});

test('Mass mode and Quiet Pages are silent', () => {
  const files = [
    ...fs.readdirSync(path.join(root, 'src/mass')).map((f) => 'src/mass/' + f),
    'src/app/mass-follow.tsx',
    'src/app/(tabs)/mass.tsx',
    'src/app/quiet-pages/index.tsx',
    'src/app/quiet-pages/[id].tsx',
    'src/components/ColouringCanvas.tsx',
    ...fs.readdirSync(path.join(root, 'src/colouring')).map((f) => 'src/colouring/' + f),
  ];
  for (const f of files) {
    const src = read(f);
    assert.doesNotMatch(src, /expo-audio|expo-speech|expo-haptics|audio\/voice|Vibration|setInterval|autoPlay|shouldPlay/, f);
  }
  const mode = read('src/app/mass-follow.tsx');
  assert.match(mode, /if \((prefs|loaded)\.keepAwake\)/, 'keep-awake only when the parent turns it on');
  assert.match(mode, /deactivateKeepAwake/);
  const pkg = JSON.parse(read('package.json')) as { dependencies: Record<string, string> };
  assert.ok(pkg.dependencies['expo-keep-awake'] && pkg.dependencies['react-native-svg']);
});

test('Candle Sanctuary only grows and never pressures', () => {
  let s = EMPTY_SANCTUARY;
  s = recordLight(s, '2026-12-01', 'prayer');
  s = recordLight(s, '2026-12-01', 'mass');
  assert.deepEqual(s.days, ['2026-12-01']);
  assert.deepEqual(s.reasons?.['2026-12-01'], ['prayer', 'mass']);
  for (let i = 0; i < 500; i += 1) s = recordLight(s, new Date(Date.UTC(2025, 0, 1 + i)).toISOString().slice(0, 10), 'candle');
  assert.ok(SANCTUARY_KEEP >= 3650);
  assert.equal(s.days.length, 501);
  assert.equal(visibleLights(s), 501 - 11 * 42);
  const places = candlePlaces();
  assert.equal(places.length, 42);
  assert.equal(new Set(places.map((p) => p.x.toFixed(1) + ',' + p.y)).size, 42);
  for (const text of Object.values(SANCTUARY_COPY)) assert.doesNotMatch(text, /\d/);
  const guilt = /streak|points?\b|missed|in a row|don.t break|keep it up|leaderboard|badge|level up|you forgot|don.t lose/i;
  for (const f of ['src/logic/sanctuary.ts', 'src/app/sanctuary.tsx', 'src/components/Sanctuary.tsx', 'src/state/sanctuaryStore.ts', 'src/app/(tabs)/index.tsx', 'src/app/(tabs)/mass.tsx', 'src/app/mass-follow.tsx']) {
    const src = read(f).replace(/^\s*(\/\/|\/\*\*|\*).*$/gm, '');
    assert.doesNotMatch(src, guilt, f);
    assert.doesNotMatch(src, /\{[^}]*days\.length\s*\}/, f + ' must not show a count');
  }
  assert.ok(read('src/app/capsule.tsx').includes("lightCandle('intention'"));
  assert.ok(read('src/app/mass-follow.tsx').includes("lightCandle('mass'"));
});

test('Year of Grace appears on Christ the King and New Year’s Eve', () => {
  assert.equal(christTheKing(2026), '2026-11-22');
  assert.equal(christTheKing(2027), '2027-11-21');
  assert.equal(yearOfGraceDay('2026-12-31'), true);
  assert.equal(yearOfGraceDay('2026-11-22'), true);
  assert.equal(yearOfGraceDay('2026-11-23'), false);
});

test('Quiet Pages: 16+ pages with real fillable regions', () => {
  assert.ok(PAGES.length >= 16);
  const required = ['chalice-host', 'stained-glass-cross', 'sanctuary-lamp', 'rosary', 'baptismal-font', 'nativity', 'good-shepherd', 'dove-of-peace', 'angel', 'church-bell', 'easter-lily', 'sacred-heart', 'advent-wreath', 'palm-branch', 'star-of-the-sea', 'st-francis-birds'];
  for (const id of required) assert.ok(PAGES.some((p) => p.id === id), id);
  assert.equal(new Set(PAGES.map((p) => p.id)).size, PAGES.length);
  for (const page of PAGES) {
    assert.equal(page.regions[0].id, 'background', page.id);
    assert.ok(page.regions.length >= 6, page.id + ' needs at least 6 regions');
    assert.equal(new Set(page.regions.map((r) => r.id)).size, page.regions.length, page.id);
    for (const r of page.regions) {
      assert.match(r.d, /^M[\d.\- ]/, page.id + '/' + r.id);
      assert.match(r.d, /^[MLHVQCAZmlhvqcaz\d.\-\s]+$/, page.id + '/' + r.id);
      assert.ok(r.label.length > 0);
    }
  }
  for (const c of QUIET_PALETTE) assert.match(c, /^#[0-9A-F]{6}$/);
});

test('Quiet Pages engine: fill, undo, clear, save per child', () => {
  let s = startState();
  s = fillRegion(s, 'host', '#C9A45C');
  s = fillRegion(s, 'bowl', '#B23A3A');
  assert.deepEqual(s.fills, { host: '#C9A45C', bowl: '#B23A3A' });
  assert.equal(fillRegion(s, 'bowl', '#B23A3A'), s);
  s = undo(s);
  assert.deepEqual(s.fills, { host: '#C9A45C' });
  s = clearAll(s);
  assert.deepEqual(s.fills, {});
  s = undo(s);
  assert.deepEqual(s.fills, { host: '#C9A45C' });
  const saved = saveFills(saveFills({}, 'child-a', 'chalice-host', { host: '#C9A45C', gone: '#000000' }), 'child-b', 'chalice-host', { bowl: '#B23A3A' });
  assert.deepEqual(loadFills(saved, 'child-a', 'chalice-host', ['host', 'bowl']), { host: '#C9A45C' });
  assert.deepEqual(loadFills(saved, 'child-b', 'chalice-host', ['host', 'bowl']), { bowl: '#B23A3A' });
  assert.ok(!read('src/app/game/[kind].tsx').includes('const CROSS'), 'old 12-tile cross is gone');
});

test('Quiz screen supports explanations, references, ordering and matching', () => {
  assert.equal(checkOrder(['a', 'b', 'c'], ['a', 'b', 'c']), true);
  assert.equal(checkOrder(['a', 'b', 'c'], ['b', 'a', 'c']), false);
  assert.equal(checkMatch([['x', '1'], ['y', '2']], { x: '1', y: '2' }), true);
  assert.equal(checkMatch([['x', '1'], ['y', '2']], { x: '2', y: '1' }), false);
  const items = ['one', 'two', 'three', 'four'];
  const shuffled = stableShuffle(items, 'q1');
  assert.deepEqual(stableShuffle(items, 'q1'), shuffled);
  assert.deepEqual([...shuffled].sort(), [...items].sort());
  assert.notDeepEqual(shuffled, items);
  assert.equal(questionKind({ prompt: 'p', choices: [], answerIndex: 0, type: 'order', order: ['a', 'b'] }), 'order');
  assert.equal(questionKind({ prompt: 'p', choices: [], answerIndex: 0, type: 'match', pairs: [['a', '1'], ['b', '2']] }), 'match');
  assert.equal(questionKind({ prompt: 'p', choices: ['a'], answerIndex: 0, type: 'multiple_choice' }), 'choice');
  const screen = read('src/app/quiz/[id].tsx');
  assert.ok(screen.includes('question.explanation') && screen.includes('refsLine(question.refs)') && screen.includes('ArrangeQuestion'));
});

test('Tabs are organised (Build 18): Today, Pray, Stories & Play, More; Mass opens from Today; grown-up rows gated', () => {
  // Build 19: a layered entrance replaces the tabs. Every inner screen has Back.
  const layout = read('src/app/(tabs)/_layout.tsx');
  assert.match(layout, /<Stack/);
  for (const f of ['src/app/(tabs)/prayers.tsx', 'src/app/(tabs)/games.tsx', 'src/app/(tabs)/mass.tsx', 'src/app/(tabs)/more.tsx', 'src/app/kids.tsx', 'src/app/parents.tsx']) assert.match(read(f), /\bback\b/, f);
  const more = read('src/app/(tabs)/more.tsx');
  for (const href of ['/parental-controls', '/settings', '/family', '/subscription', '/invite-family']) {
    assert.match(more, new RegExp("href: '" + href.replace(/[()/]/g, '\\$&') + "', parent: true"), href);
  }
  for (const href of ['/personal-dates', '/capsule', '/acknowledgements', '/resources', '/discover']) assert.ok(more.includes("'" + href + "'"), href);
  const pray = read('src/app/(tabs)/prayers.tsx');
  for (const piece of ['/prayer-book/chapter/[id]', '/prayer-book/[id]', "'/devotions'", 'searchBook']) assert.ok(pray.includes(piece), piece);
  assert.ok(read('src/app/(tabs)/mass.tsx').includes('/holy-days'));
  for (const dup of ["'/prayer-book'", "'/shop'", 'YearSwitcher', 'SessionTimer']) assert.ok(!more.includes(dup), 'Family hub has no duplicate ' + dup);
  const home = read('src/app/(tabs)/index.tsx');
  for (const piece of ['/prayer/[id]', '/kids', '/parents']) assert.ok(home.includes(piece), piece);
  const kids = read('src/app/kid-space.tsx') + read('src/logic/kidPicker.ts');
  for (const piece of ['/library/stories', '/(tabs)/games', '/kids-prayers', '/saints', 'kidSpaceTitle']) assert.ok(kids.includes(piece), piece);
  const parents = read('src/app/parents.tsx');
  for (const piece of ['/(tabs)/mass', '/calendar', '/parent', '/family', '/notifications', '/paywall', '/(tabs)/more']) assert.ok(parents.includes("'" + piece + "'"), piece);
});
