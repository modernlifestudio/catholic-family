import assert from 'node:assert/strict';
import test from 'node:test';
import { createFamily, setProgress } from '../logic/family';
import { seasonLocked } from '../logic/premium';
import { referralFromUrl as _r } from './logic';
import { ADVENT_CARDS, COACH, DILEMMAS, LENT_CARDS, MASS_DECODER, MILESTONES, ROSARY_DECODER, SPARRING, YOUNG_SAINTS } from './content';
import {
  addIntention,
  adventStart,
  ashWednesday,
  attachReferral,
  checkChallenge,
  easterSunday,
  gateStillOpen,
  GATE_SESSION_MS,
  giftsBetween,
  inviteCode,
  markAnswered,
  mathChallenge,
  milestonesFor,
  normaliseCode,
  passwordProblem,
  referralFromUrl,
  toggleGift,
  validPin,
  yearOfGrace,
  zeroPrepFor,
  zeroPrepLocked,
} from './logic';
import { buildFaithPlan, weekdayNote } from './faithPlan';
import { packDetail } from './packs';
import { AGE_BANDS } from '../content/types';

test('parent gate: maths challenge is grown-up level and checked exactly', () => {
  for (let i = 0; i < 50; i += 1) {
    const c = mathChallenge();
    assert.ok(c.answer >= 36, 'answer is not trivially small');
    assert.ok(checkChallenge(c, String(c.answer)));
    assert.ok(!checkChallenge(c, String(c.answer + 1)));
    assert.ok(!checkChallenge(c, ''));
  }
  assert.ok(gateStillOpen(1000, 1000 + GATE_SESSION_MS - 1));
  assert.ok(!gateStillOpen(1000, 1000 + GATE_SESSION_MS));
  assert.ok(!gateStillOpen(null, 5));
});

test('parent PIN rules reject obvious PINs', () => {
  assert.ok(validPin('2580'));
  for (const bad of ['1111', '1234', '123', 'abcd', '12345']) assert.ok(!validPin(bad), bad);
});

test('TC_IOS_CF_SEC_001: weak passwords are refused at registration', () => {
  for (const bad of ['12345678', 'password', '11111111', 'abcdefgh', '98765432', 'short']) assert.ok(passwordProblem(bad), bad);
  assert.equal(passwordProblem('Rosary-at-7pm'), null);
});

test('referral: codes are stable, private, and captured from links', () => {
  const code = inviteCode('Anne@Example.com');
  assert.equal(code, inviteCode('anne@example.com'));
  assert.match(code, /^CF-[A-HJ-NP-Z2-9]{6}$/);
  assert.ok(!code.toLowerCase().includes('anne'));
  assert.notEqual(code, inviteCode('bob@example.com'));
  assert.equal(referralFromUrl('catholicfamily://invite/' + code), code);
  assert.equal(referralFromUrl('https://modernlife.studio/catholic-family?ref=' + code.toLowerCase()), code);
  assert.equal(referralFromUrl('catholicfamily://home'), null);
  assert.equal(normaliseCode('bad!'), null);
  const own = inviteCode('me@x.co');
  assert.equal(attachReferral(undefined, own, own, 't', 'typed'), undefined, 'no self-referral');
  const first = attachReferral(undefined, code, own, 't1', 'link');
  assert.equal(first?.invitedBy, code);
  assert.equal(attachReferral(first, inviteCode('z@z.z'), own, 't2', 'link')?.invitedBy, code, 'first touch wins');
  assert.equal(_r(null), null);
});

test('liturgical dates: Easter, Ash Wednesday and Advent', () => {
  assert.equal(easterSunday(2027), '2027-03-28');
  assert.equal(easterSunday(2028), '2028-04-16');
  assert.equal(ashWednesday(2027), '2027-02-10');
  assert.equal(adventStart(2026), '2026-11-29');
  assert.equal(adventStart(2027), '2027-11-28');
  assert.equal(adventStart(2025), '2025-11-30');
});

test('zero-prep Advent and Lent cards cover every day, first week free', () => {
  assert.equal(ADVENT_CARDS.length, 28);
  assert.equal(LENT_CARDS.length, 46);
  const first = zeroPrepFor('2026-11-29');
  assert.equal(first?.season, 'advent');
  assert.equal(first?.index, 0);
  assert.equal(zeroPrepFor('2026-12-24')?.card.ref, 'Luke 2:1-7');
  assert.equal(zeroPrepFor('2027-02-10')?.season, 'lent');
  assert.equal(zeroPrepFor('2027-03-27')?.card.ref, 'Matthew 27:57-61');
  assert.equal(zeroPrepFor('2027-07-01'), null);
  for (let d = 0; d < 46; d += 1) {
    const iso = new Date(Date.UTC(2027, 1, 10 + d)).toISOString().slice(0, 10);
    assert.ok(zeroPrepFor(iso), iso);
  }
  const late = zeroPrepFor('2026-12-20')!;
  assert.ok(zeroPrepLocked(late, false, []));
  assert.ok(!zeroPrepLocked(late, false, ['pack_advent_2026']));
  assert.ok(!zeroPrepLocked(late, true, []));
  assert.ok(!zeroPrepLocked(first!, false, []));
});

test('season packs now open genuinely additional content', () => {
  // Build 19: every seasonal programme is Premium; today's plan and 3 zero-prep days stay free.
  assert.equal(seasonLocked('season-advent', false), true);
  assert.equal(seasonLocked('season-lent-c', false), true);
  assert.equal(seasonLocked('season-advent', true), false);
  assert.equal(seasonLocked('season-advent-8-11', false), true);
  assert.equal(seasonLocked('season-advent-8-11', false, ['pack_advent_2026']), false);
  assert.equal(seasonLocked('season-lent-12-14', false, ['pack_lent']), false);
  for (const id of ['pack_advent_2026', 'pack_lent', 'pack_easter']) {
    const pack = packDetail(id)!;
    assert.ok(pack.contents.every((item) => item.count > 0), id);
    assert.ok(pack.afterPurchase.length > 20);
  }
});

test('milestones follow the child age band', () => {
  assert.deepEqual(milestonesFor('2-4'), []);
  assert.deepEqual(milestonesFor('5-7').map((m) => m.id), ['first-reconciliation', 'first-communion']);
  assert.deepEqual(milestonesFor('15-18').map((m) => m.id), ['confirmation']);
  assert.equal(MILESTONES.length, 3);
});

test('generosity tracker toggles and counts without ranking', () => {
  let log = toggleGift({}, 'c1', '2026-12-01', 'patience');
  log = toggleGift(log, 'c1', '2026-12-02', 'help');
  log = toggleGift(log, 'c1', '2026-12-02', 'sharing');
  assert.equal(giftsBetween(log, 'c1', '2026-12-01', '2026-12-31'), 3);
  log = toggleGift(log, 'c1', '2026-12-02', 'help');
  assert.equal(giftsBetween(log, 'c1', '2026-12-01', '2026-12-31'), 2);
});

test('answered prayer capsule builds a Year of Grace', () => {
  let list = addIntention([], '  Grandad’s operation ', 'Grandad', '2026-03-01', 'i1');
  list = addIntention(list, '', '', '2026-03-02', 'i2');
  assert.equal(list.length, 1);
  list = markAnswered(list, 'i1', '2026-04-10', 'Went well');
  const recap = yearOfGrace(list, 2026);
  assert.equal(recap.answered, 1);
  assert.equal(recap.months[0].month, 4);
});

test('BUG_CF_010: replaying a quiz keeps every attempt', () => {
  let fam = createFamily({ parentName: 'A', email: 'a@b.co', country: 'UK', language: 'en', goals: [], reminder: 'none', sessionLengthMin: 10, children: [{ displayName: 'K', ageBand: '8-11' }] });
  fam = setProgress(fam, 'c', 'quiz', 'q', 'completed', '2026-12-01T10:00:00Z', { score: 3, total: 5 });
  fam = setProgress(fam, 'c', 'quiz', 'q', 'completed', '2026-12-02T10:00:00Z', { score: 5, total: 5 });
  const entry = fam.progress['c:quiz:q'];
  assert.equal(entry.attempts?.length, 2);
  assert.equal(entry.score, 5);
});

test('daily faith plan: short and long, one question per age band', () => {
  const kids = [{ id: 'a', displayName: 'Ann', ageBand: '5-7' as const }, { id: 'b', displayName: 'Ben', ageBand: '15-18' as const }];
  const day = (title: string) => ({ prompt: { title: 'Morning', prayerText: 'Amen', intention: 'For ' + title } as never, discussion: null, action: 'Be kind', virtue: { title: 'Hope', definition: 'Trust' } as never, bibleStoryId: null, printableId: 'p1', season: null } as never);
  const short = buildFaithPlan('2026-12-09', kids, [{ band: '15-18', day: day('teens') }, { band: '5-7', day: day('little') }], 'short');
  assert.deepEqual(short.steps.map((s) => s.kind), ['prayer', 'talk', 'live']);
  assert.equal(short.steps[1].lenses.length, 2);
  assert.equal(short.steps[1].lenses[0].who, 'Ann');
  const long = buildFaithPlan('2026-12-09', kids, [{ band: '5-7', day: day('little') }], 'long');
  assert.ok(long.steps.some((s) => s.kind === 'learn') && long.steps.some((s) => s.kind === 'printable'));
  assert.match(weekdayNote('2026-12-13') ?? '', /Sunday/);
  assert.equal(weekdayNote('2026-12-09'), null);
});

test('content: every item cites sources, every age has a coach script, nothing mentions AI', () => {
  const all = [...MASS_DECODER, ...ROSARY_DECODER, ...SPARRING, ...DILEMMAS, ...COACH, ...MILESTONES];
  for (const item of all) {
    const roots = item.roots;
    assert.ok(roots.scripture.length + roots.ccc.length + (roots.other?.length ?? 0) > 0, item.id);
    for (const n of roots.ccc) assert.ok(n >= 1 && n <= 2865, 'CCC range ' + n);
  }
  for (const q of COACH) for (const band of AGE_BANDS) assert.ok(q.scripts[band].length > 30, q.id + band);
  for (const t of SPARRING) assert.equal(t.replies.filter((r) => r.best).length, 1, t.id);
  for (const d of DILEMMAS) assert.ok(YOUNG_SAINTS.some((s) => s.id === d.saintId), d.id);
  const text = JSON.stringify([all, ADVENT_CARDS, LENT_CARDS, YOUNG_SAINTS]);
  assert.ok(!/\bAI\b|artificial intelligence|language model|chatbot/i.test(text));
});
