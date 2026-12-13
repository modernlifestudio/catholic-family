import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { bibleStories, planSource, prayers, quizzes, saints, storyCards } from '../content/catalog';
import { AGE_BANDS, type AgeBand } from '../content/types';
import { itemMatchesAge } from './age';
import { activeAgeBand, ALL_CHILDREN, createFamily, migrateBuild18, pickAgeBand, pickChild, type FamilyData } from './family';
import { gameLineup } from './lineup';
import { buildDayPlan } from './plan';
import { PRODUCTS_FOR_SALE } from './products';
import { mulberry32 } from './games';
import { matchCount, memoryPairs } from './gameDecks';
import {
  TODDLER_MATCH_PAIRS,
  TODDLER_MAX_CHOICES,
  TODDLER_MAX_WORDS,
  TODDLER_SAINT_PAIRS,
  TODDLER_STORIES,
  placeStep,
  toddlerIsMatch,
  toddlerMatchDeck,
  wordCount,
} from './toddler';

const SRC = join(__dirname, '..');
function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return name === 'generated' ? [] : walk(path);
    return /\.(ts|tsx)$/.test(name) && !/\.test\.ts$/.test(name) ? [path] : [];
  });
}
const SOURCES = walk(SRC).map((path) => ({ path, text: readFileSync(path, 'utf8') }));
const read = (rel: string) => readFileSync(join(SRC, rel), 'utf8');

function family(children: { displayName: string; ageBand: AgeBand }[]): FamilyData {
  return createFamily({ parentName: 'Tom', email: 'tom@example.com', country: 'United Kingdom', language: 'en', goals: [], reminder: 'none', sessionLengthMin: 10, children } as never);
}

test('one tap on an age switches every screen to that age without editing the child', () => {
  const fam = family([{ displayName: 'Fiorella', ageBand: '2-4' }]);
  for (const band of AGE_BANDS) {
    const next = pickAgeBand(fam, band);
    assert.equal(activeAgeBand(next), band);
    assert.equal(next.children[0].ageBand, '2-4');
  }
  assert.equal(activeAgeBand(pickAgeBand(pickAgeBand(fam, '15-18'), '2-4')), '2-4');
});

test('one tap on a child switches to that child and their age', () => {
  const fam = family([{ displayName: 'A', ageBand: '2-4' }, { displayName: 'B', ageBand: '12-14' }]);
  const b = fam.children[1].id;
  const next = pickChild(pickAgeBand(fam, '8-11'), b);
  assert.equal(next.activeChildId, b);
  assert.equal(activeAgeBand(next), '12-14');
  // Picking an age a child already has switches to that child.
  assert.equal(pickAgeBand(fam, '12-14').activeChildId, b);
  assert.equal(activeAgeBand({ ...fam, activeChildId: ALL_CHILDREN }), '2-4');
});

test('the age bar is on Home, Stories & Play and every library list, with no Parent Gate', () => {
  const bar = read('components/AgeBar.tsx');
  assert.doesNotMatch(bar, /requireParent|ParentGate/);
  for (const screen of ['app/(tabs)/index.tsx', 'app/(tabs)/games.tsx', 'app/library/[kind].tsx']) assert.match(read(screen), /<AgeBar/);
  assert.doesNotMatch(read('components/ChildSwitcher.tsx'), /requireParent/);
});

test('Build 18 restores strict age filtering once for every family', () => {
  const fam = { ...family([{ displayName: 'A', ageBand: '2-4' }]), contentAccess: 'all-ages' as const };
  const migrated = migrateBuild18(fam);
  assert.equal(migrated.contentAccess, 'age-matched');
  assert.equal(migrateBuild18({ ...migrated, contentAccess: 'all-ages' }).contentAccess, 'all-ages');
});

test('ages 2–4 never see a story, quiz or prayer tagged for 15–18 (or any other age)', () => {
  for (const band of AGE_BANDS) {
    const stories = storyCards().filter((c) => itemMatchesAge({ ageGroup: c.ageGroup }, band, 'age-matched'));
    assert.ok(stories.length >= 100, band + ' stories ' + stories.length);
    assert.ok(stories.every((c) => c.ageGroup === band), band + ' leaked a story for another age');
    const qs = quizzes.filter((q) => itemMatchesAge({ ageGroup: q.ageGroup }, band, 'age-matched'));
    assert.ok(qs.length >= 100 && qs.every((q) => q.ageGroup === band));
    const ps = prayers.filter((p) => itemMatchesAge({ ages: p.ages }, band, 'age-matched'));
    assert.ok(ps.length >= 8 && ps.every((p) => p.ages.includes(band) || p.ages.includes('shared')));
    assert.ok(saints.filter((s) => s.stories[band]).length >= 50);
  }
});

test('the day plan story and Home cards stay inside the active age for a whole year', () => {
  for (const band of AGE_BANDS) {
    const d = new Date(Date.UTC(2026, 11, 1));
    for (let i = 0; i < 366; i += 3) {
      const iso = new Date(d.getTime() + i * 86400000).toISOString().slice(0, 10);
      const plan = buildDayPlan(iso, band, planSource('B'));
      if (plan.bibleStoryId) {
        const story = bibleStories.find((s) => s.id === plan.bibleStoryId);
        assert.equal(story?.ageGroup, band, iso + ' ' + band);
      }
    }
  }
  const home = read('app/(tabs)/index.tsx');
  assert.match(home, /itemMatchesAge\(\{ ages: prayer.ages \}, band, 'age-matched'\)/);
});

test('young ages never get the adult saint reference text', () => {
  assert.match(read('app/saint/[id].tsx'), /ageBand === '12-14' \|\| ageBand === '15-18'/);
});

test('toddler Saint Match is a 2×2 board of face-up picture cards', () => {
  assert.equal(TODDLER_MATCH_PAIRS, 2);
  for (let seed = 1; seed < 40; seed++) {
    const deck = toddlerMatchDeck(mulberry32(seed));
    assert.equal(deck.length, 4);
    assert.ok(deck.every((c) => c.label.split(/\s+/).length <= 3 && c.picture.length > 0));
    const saint = deck.find((c) => c.side === 'saint')!;
    const partner = deck.find((c) => c.pairId === saint.pairId && c.side === 'picture')!;
    assert.ok(toddlerIsMatch(saint, partner));
  }
  assert.ok(TODDLER_SAINT_PAIRS.length >= 10);
  assert.ok(TODDLER_SAINT_PAIRS.every((p) => p.word.split(' ').length <= 3));
});

test('toddler Story Order is three short picture steps placed by tapping', () => {
  assert.ok(TODDLER_STORIES.length >= 8);
  for (const story of TODDLER_STORIES) {
    assert.equal(story.steps.length, 3);
    for (const step of story.steps) assert.ok(wordCount(step.text) <= TODDLER_MAX_WORDS, step.text);
  }
  assert.deepEqual(placeStep([], 0), { placed: [0], ok: true });
  assert.deepEqual(placeStep([0], 2), { placed: [0], ok: false });
  const ui = read('components/ToddlerGames.tsx');
  assert.doesNotMatch(ui, /setInterval|setTimeout|score/i);
});

test('every 2–4 game routes to the toddler version or offers 3 choices at most', () => {
  const screen = read('app/game/[kind].tsx');
  assert.match(screen, /isToddler\(ageBand\) && \(kind === 'match' \|\| kind === 'memory'\)/);
  assert.match(screen, /isToddler\(ageBand\) && \(kind === 'order' \|\| kind === 'bible'\)/);
  assert.ok(TODDLER_MAX_CHOICES <= 3);
  assert.ok(matchCount('2-4', 'standard') <= 3 && memoryPairs('2-4', 'standard') <= 3);
  assert.ok(gameLineup('2-4').every((g) => ['colouring', 'match', 'bible', 'who-am-i'].includes(g.kind)));
});

test('no extra purchases: only the two subscriptions are for sale, and no screen sells a pack', () => {
  assert.deepEqual([...PRODUCTS_FOR_SALE], ['catholic_family_annual', 'catholic_family_monthly']);
  for (const { path, text } of SOURCES) {
    assert.doesNotMatch(text, /purchasePack|router\.push\('\/shop'\)|pathname: '\/pack\/\[id\]'|Buy (a )?season pack/i, path);
  }
  assert.match(read('app/shop.tsx'), /Redirect href="\/paywall"/);
  assert.match(read('app/pack/[id].tsx'), /Redirect href="\/paywall"/);
  assert.doesNotMatch(read('logic/storePrices.ts'), /PACK/);
});

test('opening the app never asks for an Apple ID', () => {
  const ctx = read('state/FamilyContext.tsx');
  assert.match(ctx, /loadStoreGrants\(\{ askAppleId: false \}\)/);
  assert.equal((ctx.match(/askAppleId: true/g) ?? []).length, 1, 'only Restore Purchases may ask');
  const kit = read('logic/storeKit.ts');
  assert.match(kit, /if \(options\.askAppleId\) await store\.restorePurchases\(\)/);
  for (const { path, text } of SOURCES) assert.doesNotMatch(text, /expo-apple-authentication|AppleAuthentication/, path);
});

test('the subscription page is short, plain and lists everything included', () => {
  const pay = read('app/paywall.tsx');
  assert.match(pay, /Everything for your Catholic family, in one place/);
  assert.match(pay, /No extra purchases, ever/);
  assert.match(pay, /Restore purchases/);
  assert.match(pay, /Terms/);
  assert.match(pay, /Privacy/);
  assert.doesNotMatch(pay, /\/shop|pack_|purchasePack/);
});

test('four simple tabs', () => {
  const tabs = read('app/(tabs)/_layout.tsx');
  const visible = (tabs.match(/<Tabs\.Screen/g) ?? []).length - (tabs.match(/href: null/g) ?? []).length;
  assert.equal(visible, 4);
  for (const label of ['Today', 'Pray', 'Stories & Play', 'More']) assert.ok(tabs.includes("title: '" + label + "'"), label);
});

test('Build 18 copy is British English with no AI wording', () => {
  const files = ['app/paywall.tsx', 'app/(tabs)/index.tsx', 'components/AgeBar.tsx', 'components/ToddlerGames.tsx', 'logic/toddler.ts'];
  for (const f of files) {
    const text = read(f);
    assert.doesNotMatch(text, /\bcolor\b(?!:|=|\})|favorite|\bprogram\b|\bAI\b|artificial intelligence/, f);
  }
});
