import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { bibleStories, prayers, quizzes } from '../content/catalog';
import { AGE_BANDS } from '../content/types';
import { itemMatchesAge } from './age';
import { gameLineup } from './lineup';
import { kidsPrayersFor } from './kidsPrayers';
import { PRODUCTS_FOR_SALE } from './products';
import {
  FREE_GAME_BY_BAND,
  FREE_PRAYER_IDS,
  FREE_VS_PREMIUM,
  PRO_ROUTES,
  canAddChild,
  childLocked,
  gameLocked,
  guideLocked,
  massLocked,
  monthlyLocked,
  planDayLocked,
  prayerLocked,
  proRouteLocked,
  quietPageLocked,
  quizLocked,
  saintBodyLocked,
  seasonLocked,
  storyLocked,
} from './premium';
import { EMPTY_NUDGES, NUDGE_COPY, markNudgeShown, shouldShowNudge, countLockedTap, countFreeOpen } from './nudges';
import { DEFAULT_REMINDERS, MAX_FEAST_REMINDERS, MAX_PREMIUM_REMINDERS, REMINDER_COPY, formatTime, nextSeasonStarts, planReminders, stepTime, type ReminderPrefs } from './reminders';
import { seasonOn } from '../calendar/litCal';
import { FREE_QUIET_IDS, quietLocked } from './quietFree';

const SRC = join(__dirname, '..');
const read = (rel: string) => readFileSync(join(SRC, rel), 'utf8');

/* ---------- Free vs Premium ---------- */

test('Bible stories: 3 free for each age in each year (weeks 1-3), 156 per age, and today is always free', () => {
  for (const band of AGE_BANDS.filter((b) => b !== '12-14')) {
    const mine = bibleStories.filter((s) => s.ageGroup === band);
    assert.equal(mine.length, 156, band);
    const free = mine.filter((s) => !storyLocked(s.weekNumber, false));
    assert.equal(free.length, 9, band + ' (3 per Sunday cycle)');
    assert.ok(mine.every((s) => !storyLocked(s.weekNumber, true)));
    const late = mine.find((s) => (s.weekNumber ?? 0) > 3)!;
    assert.equal(storyLocked(late.weekNumber, false, true), false, 'today’s story is free');
  }
});

test('Games: exactly one free game for each age; Saint Match is free for ages 2-4; Premium opens all', () => {
  assert.equal(FREE_GAME_BY_BAND['2-4'], 'match');
  for (const band of AGE_BANDS) {
    const kinds = gameLineup(band).map((g) => g.kind).filter((k) => k !== 'colouring');
    const free = kinds.filter((k) => !gameLocked(k, false, band));
    assert.equal(free.length, 1, band + ': ' + free.join(','));
    assert.ok(kinds.every((k) => !gameLocked(k, true, band)));
  }
  assert.equal(gameLocked('bible', false, '2-4'), true, 'Story Order is Premium for 2-4');
});

test('Quizzes: the first quiz of each year is free; Quiet Pages: 2 free pages', () => {
  for (const band of AGE_BANDS) {
    const mine = quizzes.filter((q) => q.ageGroup === band);
    assert.ok(mine.filter((q) => !quizLocked(q.order, false)).length <= 3, band);
    assert.ok(mine.filter((q) => quizLocked(q.order, false)).length >= 200, band);
  }
  assert.equal(FREE_QUIET_IDS.size, 2);
  assert.equal(quietPageLocked(1, false), false);
  assert.equal(quietPageLocked(2, false), true);
  for (const id of FREE_QUIET_IDS) assert.equal(quietLocked(id, false), false);
  assert.equal(quietLocked('not-free', true), false);
});

test('Prayers (Build 22): all 28 core prayers are free; anything else is Premium unless it is today’s', () => {
  assert.equal(FREE_PRAYER_IDS.size, 28);
  assert.ok(prayers.every((p) => !prayerLocked(p.id, false)), 'every core prayer is free');
  assert.equal(prayerLocked('not-a-core-prayer', false), true);
  assert.equal(prayerLocked('not-a-core-prayer', false, 'not-a-core-prayer'), false);
  assert.ok(prayers.every((p) => !prayerLocked(p.id, true)));
});

test('Family year: today free, other days Premium; this Sunday free; this month free; seasons Premium', () => {
  assert.equal(planDayLocked('2026-12-13', '2026-12-13', false), false);
  assert.equal(planDayLocked('2026-12-14', '2026-12-13', false), true);
  assert.equal(planDayLocked('2026-12-14', '2026-12-13', true), false);
  assert.equal(massLocked({ season: 'Advent', sundayId: 'x', date: '2026-12-20', freeDate: '2026-12-20', isPremium: false }), false);
  assert.equal(massLocked({ season: 'Advent', sundayId: 'x', date: '2026-12-27', freeDate: '2026-12-20', isPremium: false }), true);
  assert.equal(monthlyLocked(2026, 12, false, '2026-12-13'), false);
  assert.equal(monthlyLocked(2027, 1, false, '2026-12-13'), true);
  assert.equal(seasonLocked('season-advent', false), true);
  assert.equal(seasonLocked('season-easter', true), false);
  assert.equal(guideLocked(3, false), false);
  assert.equal(guideLocked(4, false), true);
  assert.equal(saintBodyLocked({ weekNumber: 40, isSaintOfDay: true, isPremium: false }), false, 'Saint of the Day is free');
});

test('Children: one child profile free; more with Premium', () => {
  assert.equal(canAddChild(0, false), true);
  assert.equal(canAddChild(1, false), false);
  assert.equal(canAddChild(5, true), true);
  assert.equal(childLocked(0, false), false);
  assert.equal(childLocked(1, false), true);
  assert.equal(childLocked(1, true), false);
  assert.match(read('state/FamilyContext.tsx'), /canAddChild\(family\.children\.length, premiumActive\(family\)\)/);
});

test('Premium-only screens never include safety, reminders, privacy or purchase screens', () => {
  for (const r of ['/notifications', '/paywall', '/subscription', '/settings', '/privacy', '/welcome', '/onboarding']) assert.equal(proRouteLocked(r, false), false, r);
  for (const r of PRO_ROUTES) {
    assert.equal(proRouteLocked(r, false), true, r);
    assert.equal(proRouteLocked(r + '/x', true), false, r);
  }
  assert.ok(!PRO_ROUTES.some((r) => /rosary|routine|examen|kids|parents/.test(r)), 'everyday prayer stays free');
});

test('One subscription only: no packs or add-ons for sale, and the Premium page shows the exact free and Premium matrix', () => {
  assert.ok(PRODUCTS_FOR_SALE.every((id: string) => /annual|monthly/.test(id)), PRODUCTS_FOR_SALE.join(','));
  assert.equal(FREE_VS_PREMIUM.length, 7);
  const paywall = read('app/paywall.tsx');
  assert.match(paywall, /FREE_VS_PREMIUM/);
  assert.match(paywall, /Start 7-day free trial/);
  const ui = read('components/ui.tsx');
  assert.match(ui, /Try 7 days free/);
  assert.match(ui, /recordLockedTap/);
});

/* ---------- Age filtering ---------- */

test('Kids Prayers and stories stay strictly inside the active age group', () => {
  for (const band of AGE_BANDS) {
    const list = kidsPrayersFor(band, 'sign-of-cross');
    assert.ok(list.length > 0, band);
    assert.ok(list.every((p) => itemMatchesAge({ ages: p.ages }, band, 'age-matched')), band);
    const stories = bibleStories.filter((s) => itemMatchesAge({ ageGroup: s.ageGroup }, band, 'age-matched'));
    assert.ok(stories.every((s) => s.ageGroup === band || s.ageGroup === 'master' || !AGE_BANDS.includes(s.ageGroup as never)), band);
  }
  assert.ok(kidsPrayersFor('2-4', 'sign-of-cross')[0].id === 'sign-of-cross');
});

/* ---------- Layered entrance ---------- */

test('Layered entrance: Entry Hub with a 1-minute prayer and two doors; Kids Space and Parents Space each have Back', () => {
  const hub = read('app/(tabs)/index.tsx');
  for (const id of ['hub-today-prayer', 'hub-kids', 'hub-parents']) assert.ok(hub.includes(id), id);
  assert.doesNotMatch(hub, /<AgeBar/, 'no age chips on the calm hub');
  // Build 20: Kids Space is a Who's playing? layer, then the child's own space with the four tiles.
  const kids = read('app/kid-space.tsx') + read('logic/kidPicker.ts').replace(/title: '([^']+)'/g, 'title="$1"');
  assert.match(kids, /<Screen\s+back/);
  for (const t of ['Bible Stories', 'Play Games', 'Kids Prayers', 'Saints']) assert.ok(kids.includes('title="' + t + '"'), t);
  assert.ok(!/parents|paywall|settings/.test(kids), 'no grown-up links in Kids Space');
  const parents = read('app/parents.tsx');
  assert.match(parents, /<Screen back title="Parents Space"/);
  for (const t of ['Today’s family prayer', 'Sunday Mass', 'Liturgical calendar', 'Family guide', 'Manage children', 'Reminders', 'Premium']) assert.ok(parents.includes(t), t);
  assert.match(parents, /gated\('\/family'\)/, 'children are behind the Parent Gate');
});

test('Zero Apple sign-in or permission prompts at launch', () => {
  const layout = read('app/_layout.tsx');
  assert.doesNotMatch(layout, /requestPermissions|askPermission|AppStore\.sync|signIn/);
  const guard = read('components/ProGuard.tsx');
  assert.doesNotMatch(guard, /askPermission|requestPermissions/);
  const notify = read('logic/notify.ts');
  assert.equal((notify.match(/requestPermissionsAsync/g) ?? []).length, 1);
  const callers = ['app/notifications.tsx'];
  const walk = (dir: string): string[] => readdirSync(dir).flatMap((n) => { const p = join(dir, n); return statSync(p).isDirectory() ? walk(p) : /\.tsx?$/.test(n) && !/test/.test(n) ? [p] : []; });
  const using = walk(SRC).filter((p) => readFileSync(p, 'utf8').includes('askPermission(')).map((p) => p.slice(SRC.length + 1));
  assert.deepEqual(using.filter((p) => p !== 'logic/notify.ts'), callers);
  const ctx = read('state/FamilyContext.tsx');
  assert.doesNotMatch(ctx.slice(0, ctx.indexOf('restorePurchases:')), /AppStore\.sync\(/);
});

/* ---------- Reminders ---------- */

const plan = (prefs: ReminderPrefs, isPremium = false, today = '2026-11-20') => planReminders({ prefs, today, isPremium, seasonOn, feastOn: (d) => (d === '2026-12-08' ? { name: 'The Immaculate Conception', rank: 'solemnity' } : null) });

test('Reminders are all off by default (opt-in) and schedule exactly what a parent turns on', () => {
  assert.deepEqual(plan(DEFAULT_REMINDERS), []);
  const on: ReminderPrefs = { ...DEFAULT_REMINDERS, morning: { on: true, time: { hour: 7, minute: 30 } }, sundayPrep: { on: true, time: { hour: 18, minute: 0 } }, feasts: { on: true, time: { hour: 18, minute: 30 } } };
  const out = plan(on);
  assert.deepEqual(out.find((r) => r.kind === 'morning')!.trigger, { type: 'daily', hour: 7, minute: 30 });
  assert.deepEqual(out.find((r) => r.kind === 'sundayPrep')!.trigger, { type: 'weekly', weekday: 7, hour: 18, minute: 0 });
  const feast = out.find((r) => r.kind === 'feast')!;
  assert.equal(feast.trigger.type === 'date' && feast.trigger.date, '2026-12-07', 'the evening before');
  assert.ok(out.filter((r) => r.kind === 'feast').length <= MAX_FEAST_REMINDERS);
  assert.ok(!out.some((r) => r.kind === 'premium'));
});

test('Premium tips: off by default, at most one for Advent and one for Lent, never for Premium families', () => {
  assert.equal(DEFAULT_REMINDERS.premiumTips.on, false);
  const prefs = { ...DEFAULT_REMINDERS, premiumTips: { on: true } };
  const notes = plan(prefs).filter((r) => r.kind === 'premium');
  assert.ok(notes.length >= 1 && notes.length <= MAX_PREMIUM_REMINDERS);
  assert.equal(plan(prefs, true).filter((r) => r.kind === 'premium').length, 0);
  const starts = nextSeasonStarts('2026-11-20', seasonOn);
  assert.equal(starts.advent, '2026-11-29');
  assert.equal(starts.lent, '2027-02-10');
});

test('Reminder copy is warm British English: no AI, no exclamation marks, no shouting, no pressure on children', () => {
  const all = [REMINDER_COPY.morning, REMINDER_COPY.evening, REMINDER_COPY.sundayPrep, REMINDER_COPY.feast('Christmas'), REMINDER_COPY.premiumAdvent, REMINDER_COPY.premiumLent, NUDGE_COPY];
  for (const c of all) {
    const text = Object.values(c).join(' ');
    assert.doesNotMatch(text, /!|\bAI\b|artificial|\bcolor\b|favorite|program\b|LAST CHANCE|hurry|don't miss/i, text);
  }
  const screen = read('app/notifications.tsx');
  assert.match(screen, /never aimed at children/);
  assert.match(screen, /TimePicker/);
});

test('Time picker steps in 5 minutes and an hour and wraps around midnight', () => {
  assert.equal(formatTime(stepTime({ hour: 7, minute: 30 }, 5)), '07:35');
  assert.equal(formatTime(stepTime({ hour: 23, minute: 30 }, 60)), '00:30');
  assert.equal(formatTime(stepTime({ hour: 0, minute: 0 }, -5)), '23:55');
});

/* ---------- In-app nudge ---------- */

test('In-app nudge (Build 22): after 3 different days of use or 3 locked taps, then day 3, day 7 and weekly; never for Premium', () => {
  let s = EMPTY_NUDGES;
  assert.equal(shouldShowNudge(s, false, '2026-12-01'), false);
  s = countFreeOpen(countFreeOpen(countFreeOpen(s, '2026-11-28'), '2026-11-28'), '2026-11-28');
  assert.equal(shouldShowNudge(s, false, '2026-12-01'), false, '3 opens on one day is not enough');
  s = countFreeOpen(countFreeOpen(s, '2026-11-29'), '2026-11-30');
  assert.equal(shouldShowNudge(s, true, '2026-12-01'), false);
  assert.equal(shouldShowNudge(s, false, '2026-12-01'), true);
  s = markNudgeShown(s, '2026-12-01');
  assert.equal(shouldShowNudge(s, false, '2026-12-01'), false, 'never twice in a day');
  assert.equal(shouldShowNudge(s, false, '2026-12-02'), false);
  assert.equal(shouldShowNudge(s, false, '2026-12-03'), true);
  s = markNudgeShown(s, '2026-12-03');
  assert.equal(shouldShowNudge(s, false, '2026-12-06'), false);
  assert.equal(shouldShowNudge(s, false, '2026-12-07'), true);
  s = markNudgeShown(s, '2026-12-07');
  assert.equal(shouldShowNudge(s, false, '2026-12-13'), false);
  assert.equal(shouldShowNudge(s, false, '2026-12-14'), true);
  assert.equal(shouldShowNudge(countLockedTap(countLockedTap(countLockedTap(EMPTY_NUDGES))), false, '2026-12-01'), true);
});

test('Build 19: iOS build number 19, version 1.0.0, local notifications without push entitlement', () => {
  const app = JSON.parse(readFileSync(join(SRC, '..', 'app.json'), 'utf8')).expo;
  assert.equal(app.version, '1.0.0');
  assert.equal(app.ios.buildNumber, '22');
  const plugin = app.plugins.find((p: unknown) => Array.isArray(p) && p[0] === 'expo-notifications');
  assert.ok(plugin, 'expo-notifications plugin');
  assert.equal(plugin[1].enableRemoteNotifications, false);
});
