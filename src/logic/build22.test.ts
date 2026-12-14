import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { bibleStories, prayers, quizzes } from '../content/catalog';
import { AGE_BANDS, type AgeBand } from '../content/types';
import { itemMatchesAge } from './age';
import { addDays } from './dates';
import { quizOfDayId, storyWeekOf } from './daily';
import { gameLineup } from './lineup';
import { ASK_GROWN_UP, FIRST_WIN_COPY, nextMonday, seasonTeaser, weekAheadDue } from './moments';
import { EMPTY_NUDGES, countFreeOpen, markFirstWinShown, markNudgeShown, shouldShowFirstWin, shouldShowNudge } from './nudges';
import {
  FREE_GAME_BY_BAND, FREE_PRAYER_IDS, FREE_VS_PREMIUM, PRO_ROUTES, TASTE_ROUTES, extraLocked, gameLocked, gameOfDay,
  prayerLocked, proRouteLocked, quizLocked, storyLocked, tasteAvailable,
} from './premium';
import { FREE_QUIET_IDS, quietLocked, quietPageOfDay } from './quietFree';
import { spaceForPath } from './space';
import { ZERO_PREP_FREE_DAYS, zeroPrepFor, zeroPrepLocked } from '../features/logic';
import { SUBSCRIPTION } from '../config/subscription';
import { PRODUCTS_FOR_SALE } from './products';
import { PRAYER_BOOK } from '../prayerbook/library.test-helper';

const src = (p: string) => readFileSync(new URL('../../src/' + p, import.meta.url), 'utf8');
const days = (from: string, n: number) => Array.from({ length: n }, (_, i) => addDays(from, i));
const YEAR = days('2026-11-29', 364);

test('Build 22 walk: prayers. All 28 core prayers free; the 729-prayer book stays Premium', () => {
  assert.equal(prayers.length, 28);
  assert.equal(FREE_PRAYER_IDS.size, 28);
  for (const p of prayers) {
    assert.equal(prayerLocked(p.id, false), false, p.id + ' free');
    assert.equal(prayerLocked(p.id, true), false);
  }
  assert.ok(PRAYER_BOOK.lockedFree > 600, 'book prayers locked on free: ' + PRAYER_BOOK.lockedFree);
  assert.equal(PRAYER_BOOK.lockedPremium, 0);
});

test('Build 22 walk: stories. Free = 3 starter weeks + this week + today, every day of the year, every age', () => {
  for (const band of AGE_BANDS) {
    const mine = bibleStories.filter((s) => s.ageGroup === band && s.weekNumber != null);
    assert.ok(mine.length >= 150, band);
    for (const week of [1, 4, 20, 52]) {
      const free = mine.filter((s) => !storyLocked(s.weekNumber, false, false, week));
      const weeks = new Set(free.map((s) => s.weekNumber));
      for (const w of weeks) assert.ok((w as number) <= 3 || w === week, band + ' week ' + w);
      assert.ok(weeks.has(week), band + ' this week opens');
      assert.ok(free.length < mine.length / 5, band + ' most stories stay Premium');
    }
    assert.ok(mine.every((s) => !storyLocked(s.weekNumber, true, false, 10)));
  }
  assert.equal(storyLocked(30, false, true, 4), false, 'today’s story is free');
  const one = bibleStories.find((s) => s.weekNumber === 12)!;
  assert.equal(storyWeekOf(one.id), 12);
});

test('Build 22 walk: games. Each age has its own free game plus a different free game each day, never colouring', () => {
  for (const band of AGE_BANDS) {
    const kinds = gameLineup(band).map((g) => g.kind).filter((k) => k !== 'colouring');
    const seen = new Set<string>();
    for (const day of YEAR.slice(0, 60)) {
      const free = kinds.filter((k) => !gameLocked(k, false, band, day));
      assert.equal(free.length, 2, band + ' ' + day + ': ' + free.join(','));
      assert.ok(free.includes(FREE_GAME_BY_BAND[band]));
      const g = gameOfDay(band, day)!;
      assert.notEqual(g, FREE_GAME_BY_BAND[band]);
      assert.notEqual(g, 'colouring');
      seen.add(g);
      assert.ok(kinds.every((k) => !gameLocked(k, true, band, day)), 'Premium opens every game');
    }
    assert.equal(seen.size, kinds.length - 1, band + ' rotates through every other game');
    assert.notEqual(gameOfDay(band, '2026-12-14'), gameOfDay(band, '2026-12-15'));
  }
});

test('Build 22 walk: quizzes. The first quiz plus one age-matched quiz a day are free', () => {
  for (const band of AGE_BANDS as readonly AgeBand[]) {
    const mine = quizzes.filter((q) => itemMatchesAge({ ageGroup: q.ageGroup }, band, 'age-matched'));
    const picks = new Set<string>();
    for (const day of YEAR.slice(0, 30)) {
      const id = quizOfDayId(band, day)!;
      assert.ok(mine.some((q) => q.id === id), band + ' quiz of the day matches the age');
      picks.add(id);
      const free = mine.filter((q) => !quizLocked(q.order, false, q.id === id));
      assert.ok(free.length <= 4, band + ' ' + day + ' free ' + free.length);
      assert.ok(free.some((q) => q.id === id));
    }
    assert.ok(picks.size >= 25, band + ' a different quiz most days');
    assert.ok(mine.every((q) => !quizLocked(q.order, true)));
  }
});

test('Build 22 walk: colouring. 2 fixed pages plus one more each day; Premium opens all', () => {
  for (const day of YEAR.slice(0, 30)) {
    const page = quietPageOfDay(day)!;
    assert.ok(!FREE_QUIET_IDS.has(page));
    assert.equal(quietLocked(page, false, day), false);
    assert.equal(quietLocked(page, false, addDays(day, 1)) || quietPageOfDay(addDays(day, 1)) === page, true);
    assert.equal(quietLocked(page, true, null), false);
  }
  assert.notEqual(quietPageOfDay('2026-12-14'), quietPageOfDay('2026-12-15'));
});

test('Build 22 walk: Advent and Lent. Today’s card is always free; other late days stay Premium', () => {
  const late = zeroPrepFor('2026-12-20')!;
  assert.ok(late.index >= ZERO_PREP_FREE_DAYS);
  assert.equal(zeroPrepLocked(late, false, [], true), false, 'today');
  assert.equal(zeroPrepLocked(late, false, [], false), true, 'not today');
  assert.equal(zeroPrepLocked(late, true, [], false), false);
  assert.match(src('app/advent-lent.tsx'), /zeroPrepLocked\(day, isPremium, family\.ownedPacks \?\? \[\], true\)/);
});

test('Build 22 walk: age-specific extras. One free try each, then Premium; parent tools stay Premium', () => {
  for (const route of TASTE_ROUTES) {
    assert.ok((PRO_ROUTES as readonly string[]).includes(route), route);
    assert.equal(proRouteLocked(route, false), true);
    assert.equal(tasteAvailable(route, []), true);
    assert.equal(extraLocked(route, false, []), false, route + ' first try');
    assert.equal(extraLocked(route, false, [route]), true, route + ' after the try');
    assert.equal(extraLocked(route, true, [route]), false, route + ' Premium');
  }
  for (const route of ['/novenas', '/sacrament-prep', '/parent-coach', '/faith-plan', '/season-printables', '/devotions']) {
    assert.equal(extraLocked(route, false, []), true, route + ' stays Premium');
  }
  const guard = src('components/ProGuard.tsx');
  assert.match(guard, /markTasted\(route\)/);
  assert.match(src('app/kid-space.tsx'), /Free try/);
});

test('Build 22: child screens say "Ask a grown-up", never a buy button', () => {
  assert.equal(spaceForPath('/kids', 'parents'), 'kids');
  assert.equal(spaceForPath('/kid-space', 'parents'), 'kids');
  assert.equal(spaceForPath('/story/abc', 'kids'), 'kids', 'a story opened from Kids Space is still a child screen');
  assert.equal(spaceForPath('/', 'kids'), 'parents');
  assert.equal(spaceForPath('/parents', 'kids'), 'parents');
  assert.equal(spaceForPath('/plan', 'parents'), 'parents');
  const ui = src('components/ui.tsx');
  const kidBranch = ui.slice(ui.indexOf("if (space === 'kids')"), ui.indexOf('Part of Premium'));
  assert.match(kidBranch, /ASK_GROWN_UP\.label/);
  assert.match(kidBranch, /askParent\(\)/);
  assert.doesNotMatch(kidBranch, /Try 7 days|£|\$|Subscribe|Start/);
  assert.equal(ASK_GROWN_UP.label, 'Ask a grown-up');
  for (const f of ['app/kids.tsx', 'components/AgeBar.tsx']) {
    const s = src(f);
    assert.doesNotMatch(s, /locked \? router\.push\('\/paywall'\)|if \(locked\) return router\.push\('\/paywall'\)/, f);
    assert.match(s, /askParent\(\)/, f);
  }
});

test('Build 22 moments: season banner, first-day card, nudge on 3 days, week-ahead card', () => {
  const lent = seasonTeaser('2027-02-03', false)!;
  assert.equal(lent.season, 'lent');
  assert.equal(lent.startsOn, '2027-02-10');
  assert.equal(lent.daysToGo, 7);
  assert.equal(seasonTeaser('2027-02-09', false)!.title, 'Lent starts tomorrow');
  assert.equal(seasonTeaser('2027-02-10', false), null);
  assert.equal(seasonTeaser('2027-02-02', false), null);
  const advent = seasonTeaser('2027-11-21', false)!;
  assert.equal(advent.season, 'advent');
  assert.equal(advent.startsOn, '2027-11-28');
  assert.equal(seasonTeaser('2027-02-05', true), null, 'never for Premium');
  assert.equal(weekAheadDue('2026-12-19', false), true);
  assert.equal(weekAheadDue('2026-12-20', false), true);
  assert.equal(weekAheadDue('2026-12-21', false), false);
  assert.equal(weekAheadDue('2026-12-20', true), false);
  assert.equal(nextMonday('2026-12-19'), '2026-12-21');
  assert.equal(nextMonday('2026-12-20'), '2026-12-21');
  let s = EMPTY_NUDGES;
  assert.equal(shouldShowFirstWin(s, false, '2026-12-14'), false);
  s = countFreeOpen(s, '2026-12-14');
  assert.equal(shouldShowFirstWin(s, false, '2026-12-14'), true);
  assert.equal(shouldShowFirstWin(s, true, '2026-12-14'), false);
  assert.equal(shouldShowFirstWin(markFirstWinShown(s), false, '2026-12-15'), false, 'once only');
  assert.equal(shouldShowFirstWin(markNudgeShown(s, '2026-12-14'), false, '2026-12-14'), false, 'never with the nudge on one day');
  s = countFreeOpen(countFreeOpen(s, '2026-12-14'), '2026-12-14');
  assert.equal(shouldShowNudge(s, false, '2026-12-14'), false, '3 opens on one day');
  s = countFreeOpen(countFreeOpen(s, '2026-12-15'), '2026-12-16');
  assert.equal(s.activeDays, 3);
  assert.equal(shouldShowNudge(s, false, '2026-12-16'), true);
  assert.match(FIRST_WIN_COPY.body, /read ahead/);
  const hub = src('app/(tabs)/index.tsx');
  for (const id of ['hub-tomorrow', 'hub-season', 'hub-first-win', 'hub-nudge']) assert.match(hub, new RegExp(id));
  assert.match(src('app/parents.tsx'), /parents-week-ahead/);
});

test('Build 22 copy: written for one child, honest free line, no "AI", no price or product change', () => {
  const trial = src('app/trial.tsx');
  const pay = src('app/paywall.tsx');
  const ui = src('components/ui.tsx');
  assert.doesNotMatch(trial, /Unlimited children|every child|all your children/);
  assert.doesNotMatch(pay, /every child|all your children/);
  assert.doesNotMatch(ui.slice(ui.indexOf('PREMIUM_PANEL_LINES'), ui.indexOf('PREMIUM_PANEL_LINES') + 200), /every child/);
  assert.match(trial, /TRIAL_FREE_LINE/);
  assert.doesNotMatch(trial, /Bible stories and games for every age/);
  assert.equal(FREE_VS_PREMIUM[0].area, 'Family year');
  assert.equal(FREE_VS_PREMIUM[FREE_VS_PREMIUM.length - 1].area, 'Children');
  for (const f of ['app/trial.tsx', 'app/paywall.tsx', 'components/ui.tsx', 'logic/moments.ts', 'logic/premium.ts', 'logic/nudges.ts', 'app/(tabs)/index.tsx', 'app/parents.tsx', 'app/(tabs)/games.tsx']) {
    assert.doesNotMatch(src(f), /\bAI\b|artificial intelligence/, f);
  }
  assert.equal(SUBSCRIPTION.annual.price, 29.99);
  assert.equal(SUBSCRIPTION.monthly.price, 4.99);
  assert.equal(SUBSCRIPTION.trialDays, 7);
  assert.deepEqual([...PRODUCTS_FOR_SALE], ['catholic_family_annual', 'catholic_family_monthly']);
  const app = JSON.parse(src('../app.json'));
  assert.equal(app.expo.ios.buildNumber, '22');
});
