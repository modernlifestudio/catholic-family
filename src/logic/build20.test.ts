import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { mulberry32 } from './games';
import { TODDLER_SAINT_PAIRS, TODDLER_STORIES, wordCount } from './toddler';
import { SAINT_SYMBOLS, STORY_ORDER_5_7, STORY_ORDER_8_11, TEEN_VIRTUE_SCENES, TODDLER_WHO, pickFresh, recentCap, rememberRecent, storyOrderPool, virtueTag } from './kidGames';
import { kidLook, needsKidPicker } from './kidPicker';
import { gameLineup } from './lineup';
import { discussions, quizzes, saints } from '../content/catalog';
import { AGE_BANDS } from '../content/types';

const src = (p: string) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const uniq = (ids: string[]) => new Set(ids).size === ids.length;

test('Build 20 Saint Match: 30+ unique saint-and-symbol pairs for 2–4 and 5–7', () => {
  assert.ok(SAINT_SYMBOLS.length >= 30);
  assert.ok(uniq(SAINT_SYMBOLS.map((s) => s.id)));
  assert.equal(TODDLER_SAINT_PAIRS.length, SAINT_SYMBOLS.length);
  for (const s of SAINT_SYMBOLS) {
    assert.ok(wordCount(s.word) <= 3, s.word);
    assert.ok(wordCount(s.why) <= 12, s.why);
  }
});

test('Build 20 Story Order: 24+ puzzles per band, toddlers 3 steps of 8 words or fewer', () => {
  assert.ok(TODDLER_STORIES.length >= 24);
  assert.ok(uniq(TODDLER_STORIES.map((s) => s.id)));
  for (const s of TODDLER_STORIES) {
    assert.equal(s.steps.length, 3);
    for (const step of s.steps) assert.ok(wordCount(step.text) <= 8, step.text);
  }
  assert.ok(STORY_ORDER_5_7.length >= 24 && uniq(STORY_ORDER_5_7.map((s) => s.id)));
  for (const s of STORY_ORDER_5_7) {
    assert.equal(s.steps.length, 4);
    for (const step of s.steps) assert.ok(wordCount(step.text) <= 12, step.text);
  }
  assert.ok(STORY_ORDER_8_11.length >= 24 && uniq(STORY_ORDER_8_11.map((s) => s.id)));
  for (const s of STORY_ORDER_8_11) {
    assert.equal(s.steps.length, 5);
    for (const step of s.steps) assert.ok(wordCount(step.text) <= 16, step.text);
  }
  assert.equal(storyOrderPool('5-7'), STORY_ORDER_5_7);
  assert.equal(storyOrderPool('8-11'), STORY_ORDER_8_11);
  assert.equal(storyOrderPool('12-14'), null);
});

test('Build 20 Who is this?: 30+ toddler cards, exactly two choices, short questions', () => {
  assert.ok(TODDLER_WHO.length >= 30);
  assert.ok(uniq(TODDLER_WHO.map((c) => c.id)));
  for (const c of TODDLER_WHO) {
    assert.ok(wordCount(c.question) <= 8, c.question);
    assert.notEqual(c.answer, c.other);
  }
  assert.ok(saints.length >= 30, 'older Who am I? draws on the saint calendar');
});

test('Build 20 virtue scenarios, reflections and quizzes: 24–30+ per band that plays them', () => {
  assert.ok(TEEN_VIRTUE_SCENES.length >= 30);
  assert.ok(uniq(TEEN_VIRTUE_SCENES.map((s) => s.id)));
  for (const s of TEEN_VIRTUE_SCENES) assert.equal(s.choices.filter((c) => c.fit).length, 1, s.id);
  assert.equal(virtueTag('Courage'), 'fortitude');
  for (const age of AGE_BANDS) {
    assert.ok(quizzes.filter((q) => q.ageGroup === age).length >= 30, 'quizzes ' + age);
    assert.ok(discussions.filter((d) => d.ageGroup === age).length >= 30, 'reflections ' + age);
  }
});

test('Build 20 no-repeat rotation: a child walks the whole pool before any repeat', () => {
  for (const [pool, per] of [[TODDLER_STORIES.map((s) => s.id), 1], [TODDLER_WHO.map((c) => c.id), 1], [SAINT_SYMBOLS.map((s) => s.id), 2], [STORY_ORDER_5_7.map((s) => s.id), 1]] as const) {
    let recent: string[] = [];
    const seen: string[] = [];
    const rng = mulberry32(7);
    const rounds = Math.floor(pool.length / per);
    for (let i = 0; i < rounds; i++) {
      const picked = pickFresh([...pool], (x) => x, recent, per, rng);
      for (const id of picked) assert.ok(!seen.includes(id), 'repeat ' + id + ' in round ' + i);
      seen.push(...picked);
      recent = rememberRecent(recent, picked, recentCap(pool.length, per));
    }
    // Consecutive rounds never share an item after the pool is exhausted either.
    let last: string[] = [];
    for (let i = 0; i < 40; i++) {
      const picked = pickFresh([...pool], (x) => x, recent, per, rng);
      assert.ok(picked.every((id) => !last.includes(id)));
      last = picked;
      recent = rememberRecent(recent, picked, recentCap(pool.length, per));
    }
  }
});

test('Build 20 kid picker: a layer only on multi-kid devices, no menu bar in a child space', () => {
  assert.equal(needsKidPicker(null), false);
  assert.equal(needsKidPicker({ children: [{ id: 'a' }] } as never), false);
  assert.equal(needsKidPicker({ children: [{ id: 'a' }, { id: 'b' }] } as never), true);
  assert.notEqual(kidLook(0).colour, kidLook(1).colour);
  const picker = src('app/kids.tsx');
  assert.match(picker, /Who’s playing\?|PICKER_TITLE/);
  assert.match(picker, /kid-card-/);
  assert.doesNotMatch(picker, /Browse another age/, 'Build 23: no age menu on kid pages');
  assert.match(picker, /Redirect href="\/kid-space"/);
  const space = src('app/kid-space.tsx') + src('logic/kidPicker.ts').replace(/id: '([a-z-]+)'/g, "kids-$1 id: '$1'");
  assert.match(space, /Switch child/);
  assert.doesNotMatch(space, /<AgeBar/);
  for (const tile of ['kids-stories', 'kids-games', 'kids-prayers', 'kids-saints']) assert.match(space, new RegExp(tile));
  assert.doesNotMatch(space, /Change age/, 'Build 23: no age menu on kid pages');
  assert.match(space, /Add child/);
  assert.doesNotMatch(src('app/(tabs)/games.tsx'), /<AgeBar/);
  assert.match(src('app/(tabs)/index.tsx'), /router.push\('\/kids'\)/);
});

test('Build 20 first-open trial: honest pros, Start 7-Day Free Trial, Continue with Free, no Apple ID prompt', () => {
  const trial = src('app/trial.tsx');
  assert.match(trial, /Start 7-Day Free Trial/);
  assert.match(trial, /Continue with Free/);
  assert.match(trial + src('logic/conversion.ts'), /then ' \+ annualPrice \+ ' a year|then \{annual\} a year/);
  assert.match(trial, /Cancel any time/);
  assert.match(trial, /requireParent/);
  for (const pro of ['156 Bible stories', 'Every game, quiz and colouring page', '436 saints', 'Church year', 'Sunday’s Mass', 'Cancel any time']) assert.match(trial, new RegExp(pro));
  assert.doesNotMatch(trial, /Unlimited children/, 'Build 22: the first-open pitch is written for one child');
  assert.doesNotMatch(trial, /sync\(|AppleAuthentication|signInAsync/);
  assert.match(src('app/onboarding.tsx'), /router.replace\('\/trial'\)/);
  assert.match(src('app/welcome.tsx'), /router.replace\('\/trial'\)/);
  assert.doesNotMatch(trial, /\bAI\b|artificial intelligence|✓/);
});

test('Build 20 lineup, touch targets and build number', () => {
  assert.ok(gameLineup('2-4').some((g) => g.kind === 'who-am-i'));
  assert.match(src('theme/tokens.ts'), /min: 48/);
  const app = JSON.parse(readFileSync(new URL('../../app.json', import.meta.url), 'utf8'));
  assert.equal(app.expo.ios.buildNumber, '23');
  assert.equal(app.expo.version, '1.0.0');
});
