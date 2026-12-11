import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';
import {
  backupPayload,
  BACKUP_CHUNK_SIZE,
  chunkString,
  familyFromBackup,
  minimalFamilyFor,
  uuidFromHex,
} from './accounts';
import {
  applyNewPurchase,
  applyStorePurchases,
  releaseOwnership,
  scopeGrantsToAccount,
  type OwnerLedger,
  type StoreGrant,
} from './entitlements';
import { completedEntry, completedOn, createFamily, premiumActive, setProgress, type FamilyData } from './family';
import { previousStep, removeDraftChild } from './onboardingSteps';
import { prayerLayout, isStructuredPrayer } from './prayerLayout';
import { prayerResults } from './present';
import { quizTotal } from './quiz';
import { accountBackupKey, isSecureStoreKey, passwordStorageKey } from './storageKey';
import { grantFromPurchase } from './storeGrant';
import { saintMoreMarkdown } from './text';

const generated = join(__dirname, '..', 'generated');
const readJson = <T,>(name: string): T => JSON.parse(readFileSync(join(generated, name), 'utf8')) as T;

function family(email: string): FamilyData {
  return createFamily({
    parentName: 'Anne',
    email,
    country: 'United Kingdom',
    language: 'en',
    goals: ['prayer'],
    reminder: 'evening',
    sessionLengthMin: 10,
    children: [
      { displayName: 'Child A', ageBand: '5-7' },
      { displayName: 'Child B', ageBand: '8-11' },
    ],
  });
}

const TOKEN_QA3 = uuidFromHex('a'.repeat(64));
const TOKEN_QA007 = uuidFromHex('b'.repeat(64));
const FAR = '2099-01-01';
const annual = (extra: Partial<StoreGrant> = {}): StoreGrant => ({
  productId: 'catholic_family_annual',
  state: 'purchased',
  expiresOn: FAR,
  transactionKey: '2000000000000001',
  ...extra,
});

// ---------- BUG_CF_013: premium scoped to the account that bought it ----------

test('BUG_CF_013: QA scenario, a new account after reinstall does not inherit Premium', () => {
  let ledger: OwnerLedger = {};
  // 1. workqa3 buys the annual plan. StoreKit returns our appAccountToken.
  const qa3 = family('workqa3@gmail.com');
  const bought = scopeGrantsToAccount({
    grants: [annual({ appAccountToken: TOKEN_QA3 })],
    accountToken: TOKEN_QA3,
    ledger,
    mode: 'purchase',
    family: qa3,
  });
  assert.equal(bought.accepted.length, 1);
  ledger = { ...ledger, ...bought.claims };
  assert.equal(premiumActive(applyStorePurchases(qa3, bought.accepted)), true);

  // 2. Reinstall: AsyncStorage is gone, keychain ledger survives. workqa007 registers.
  const qa007 = family('workqa007@gmail.com');
  const auto = scopeGrantsToAccount({
    grants: [annual({ appAccountToken: TOKEN_QA3 })],
    accountToken: TOKEN_QA007,
    ledger,
    mode: 'auto',
    family: qa007,
  });
  assert.equal(auto.accepted.length, 0);
  assert.equal(auto.foreign.length, 1);
  assert.equal(premiumActive(applyStorePurchases(qa007, auto.accepted)), false);

  // 3. Even Restore Purchases on workqa007 does not hand over workqa3's plan.
  const restore = scopeGrantsToAccount({
    grants: [annual({ appAccountToken: TOKEN_QA3 })],
    accountToken: TOKEN_QA007,
    ledger,
    mode: 'restore',
    family: qa007,
  });
  assert.equal(restore.accepted.length, 0);
  assert.equal(restore.foreign.length, 1);

  // 4. workqa3 signs back in and keeps Premium.
  const back = scopeGrantsToAccount({
    grants: [annual({ appAccountToken: TOKEN_QA3 })],
    accountToken: TOKEN_QA3,
    ledger,
    mode: 'auto',
    family: qa3,
  });
  assert.equal(back.accepted.length, 1);
});

test('BUG_CF_013: build 7 purchases without a token are not handed to a new account automatically', () => {
  const legacy = annual({ appAccountToken: null });
  const fresh = family('workqa007@gmail.com');
  const auto = scopeGrantsToAccount({ grants: [legacy], accountToken: TOKEN_QA007, ledger: {}, mode: 'auto', family: fresh });
  assert.equal(auto.accepted.length, 0);
  assert.equal(auto.unclaimed.length, 1);
  assert.equal(premiumActive(applyStorePurchases(fresh, auto.accepted)), false);
});

test('BUG_CF_013: the account that already had Premium before the update keeps it and claims it', () => {
  const legacy = annual({ appAccountToken: null });
  const paid = applyStorePurchases(family('workqa3@gmail.com'), [legacy]);
  const auto = scopeGrantsToAccount({ grants: [legacy], accountToken: TOKEN_QA3, ledger: {}, mode: 'auto', family: paid });
  assert.equal(auto.accepted.length, 1);
  assert.deepEqual(auto.claims, { '2000000000000001': TOKEN_QA3 });
});

test('BUG_CF_013: ledger ownership blocks other accounts; explicit restore claims an unowned purchase', () => {
  const legacy = annual({ appAccountToken: null });
  const ledger: OwnerLedger = { '2000000000000001': TOKEN_QA3 };
  const other = scopeGrantsToAccount({ grants: [legacy], accountToken: TOKEN_QA007, ledger, mode: 'restore', family: family('b@x.com') });
  assert.equal(other.foreign.length, 1);
  const claim = scopeGrantsToAccount({ grants: [legacy], accountToken: TOKEN_QA007, ledger: {}, mode: 'restore', family: family('b@x.com') });
  assert.equal(claim.accepted.length, 1);
  assert.equal(claim.claims['2000000000000001'], TOKEN_QA007);
  assert.deepEqual(releaseOwnership(ledger, TOKEN_QA3), {});
});

test('BUG_CF_013: token comparison ignores case; purchase from another account is rejected', () => {
  const grant = annual({ appAccountToken: TOKEN_QA3.toUpperCase() });
  const same = scopeGrantsToAccount({ grants: [grant], accountToken: TOKEN_QA3, ledger: {}, mode: 'auto', family: family('a@x.com') });
  assert.equal(same.accepted.length, 1);
  const other = scopeGrantsToAccount({ grants: [grant], accountToken: TOKEN_QA007, ledger: {}, mode: 'purchase', family: family('b@x.com') });
  assert.equal(other.accepted.length, 0);
  assert.equal(other.foreign.length, 1);
});

test('BUG_CF_013: StoreKit purchases carry transaction key and account token', () => {
  const grant = grantFromPurchase({
    productId: 'catholic_family_annual',
    purchaseState: 'purchased',
    id: '2000000000000009',
    originalTransactionIdentifierIOS: '2000000000000001',
    appAccountToken: TOKEN_QA3,
  });
  assert.equal(grant?.transactionKey, '2000000000000001');
  assert.equal(grant?.appAccountToken, TOKEN_QA3);
});

test('a new purchase keeps the rest of the account: packs keep the plan, plans keep the packs', () => {
  const withPlan = applyStorePurchases(family('a@x.com'), [annual()]);
  const plusPack = applyNewPurchase(withPlan, { productId: 'pack_lent', state: 'purchased' });
  assert.equal(premiumActive(plusPack), true);
  assert.deepEqual(plusPack.ownedPacks, ['pack_lent']);
  const plusPlan = applyNewPurchase({ ...family('a@x.com'), ownedPacks: ['pack_lent'] }, annual());
  assert.equal(premiumActive(plusPlan), true);
  assert.deepEqual(plusPlan.ownedPacks, ['pack_lent']);
});

test('account tokens are valid UUIDs', () => {
  assert.match(TOKEN_QA3, /^[0-9a-f]{8}-[0-9a-f]{4}-5[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
  assert.notEqual(TOKEN_QA3, TOKEN_QA007);
  assert.throws(() => uuidFromHex('abc'));
});

// ---------- BUG_CF_012: account recognised after reinstall ----------

test('BUG_CF_012: the keychain copy restores the household but never the entitlement', () => {
  const paid = applyStorePurchases({ ...family('workqa3@gmail.com'), ownedPacks: ['pack_lent'] }, [annual()]);
  const withHistory = setProgress(paid, 'all', 'prayer', 'angelus', 'completed', '2026-12-11T10:00:00.000Z');
  const raw = backupPayload(withHistory);
  assert.doesNotMatch(raw, /annual/);
  const restored = familyFromBackup(raw, ' WorkQA3@gmail.com ');
  assert.ok(restored);
  assert.equal(restored.parentName, 'Anne');
  assert.deepEqual(restored.children.map((child) => child.displayName), ['Child A', 'Child B']);
  assert.equal(restored.progress['all:prayer:angelus']?.status, 'completed');
  assert.equal(premiumActive(restored), false);
  assert.deepEqual(restored.ownedPacks, []);
  assert.equal(familyFromBackup(raw, 'workqa007@gmail.com'), null);
  assert.equal(familyFromBackup('{not json', 'workqa3@gmail.com'), null);
  assert.equal(familyFromBackup(null, 'workqa3@gmail.com'), null);
});

test('BUG_CF_012: keychain copies are chunked into small items and join back exactly', () => {
  const big = backupPayload({ ...family('a@x.com'), parentNotes: { x: 'n'.repeat(5000) } });
  const parts = chunkString(big);
  assert.ok(parts.length > 1);
  assert.ok(parts.every((part) => part.length <= BACKUP_CHUNK_SIZE));
  assert.equal(parts.join(''), big);
  assert.deepEqual(chunkString(''), ['']);
});

test('BUG_CF_012: backup and password keys are valid keychain keys and differ', () => {
  const key = accountBackupKey('workqa3@gmail.com');
  assert.ok(isSecureStoreKey(key));
  assert.notEqual(key, passwordStorageKey('workqa3@gmail.com'));
  assert.equal(key, accountBackupKey(' WORKQA3@gmail.com'));
});

test('BUG_CF_012: accounts from build 7/8 with no copy get a minimal household after the password check', () => {
  const minimal = minimalFamilyFor('workqa3@gmail.com');
  assert.equal(minimal.email, 'workqa3@gmail.com');
  assert.equal(minimal.onboarded, true);
  assert.equal(minimal.children.length, 1);
  assert.equal(premiumActive(minimal), false);
});

// ---------- BUG_CF_009 / BUG_CF_010: quiz completion ----------

test('BUG_CF_009/010: quiz completion is stored with the score and found again on reopen', () => {
  const base = family('a@x.com');
  const done = setProgress(base, 'child_1', 'quiz', 'our-father', 'completed', '2026-12-11T10:00:00.000Z', { score: 2, total: 3 });
  const entry = completedEntry(done, 'child_1', 'quiz', 'our-father');
  assert.equal(entry?.score, 2);
  assert.equal(entry?.total, 3);
  assert.equal(completedEntry(done, 'child_2', 'quiz', 'our-father'), null);
  assert.equal(completedEntry(base, 'child_1', 'quiz', 'our-father'), null);
  assert.equal(quizTotal({ questions: [1, 2], puzzle: { answer: 'x' } }), 3);
  assert.equal(quizTotal({ questions: [1, 2], puzzle: null }), 2);
});

// ---------- BUG_CF_004: We prayed this ----------

test('BUG_CF_004: a prayer marked today reads as prayed today', () => {
  const now = new Date();
  const local = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0') + '-' + String(now.getDate()).padStart(2, '0');
  const done = setProgress(family('a@x.com'), 'all', 'prayer', 'sign-of-cross', 'completed', now.toISOString());
  const entry = done.progress['all:prayer:sign-of-cross'];
  assert.equal(completedOn(entry, local), true);
  assert.equal(completedOn(entry, '2000-01-01'), false);
  assert.equal(completedOn(null, local), false);
});

// ---------- BUG_CF_005 / BUG_CF_006: prayer search ----------

type P = { id: string; title: string; text: string; shelf: string };
type Q = { id: string; title: string; intention: string; prayerText: string; traditionalPrayer?: string | null; ageGroup: string };
const prayerData = readJson<{ prayers: P[] }>('prayers.json').prayers;
const promptData = readJson<Q[] | { prompts: Q[] }>('prompts.json');
const promptList: Q[] = Array.isArray(promptData) ? promptData : promptData.prompts;
const titleOf = (id: string | null | undefined) => prayerData.find((prayer) => prayer.id === id)?.title ?? '';

test('BUG_CF_005: an unrelated keyword returns no rows so the No results state shows', () => {
  for (const filter of ['All', 'Morning', 'Evening', 'Healing'] as const) {
    const result = prayerResults({ prayers: prayerData, prompts: promptList, filter, query: 'zzqxv unrelated', titleOf });
    assert.equal(result.empty, true, filter);
    assert.equal(result.searching, true);
  }
});

test('BUG_CF_006: search and category apply together (Glory Be + Healing)', () => {
  const healing = prayerResults({ prayers: prayerData, prompts: promptList, filter: 'Healing', query: '', titleOf });
  assert.ok(healing.prayers.length + healing.prompts.length > 0);
  const both = prayerResults({ prayers: prayerData, prompts: promptList, filter: 'Healing', query: 'Glory Be', titleOf });
  for (const prayer of both.prayers) assert.match((prayer.title + ' ' + prayer.text).toLowerCase(), /glory be/);
  for (const prompt of both.prompts) {
    assert.match((titleOf(prompt.traditionalPrayer) + ' ' + prompt.title + ' ' + prompt.intention + ' ' + prompt.prayerText).toLowerCase(), /glory be/);
  }
  assert.ok(!both.prayers.some((prayer) => prayer.id === 'our-father'));
  const all = prayerResults({ prayers: prayerData, prompts: promptList, filter: 'All', query: 'glory be', titleOf });
  assert.ok(all.prayers.some((prayer) => prayer.id === 'glory-be'));
});

// ---------- BUG_CF_007: Angelus layout ----------

test('BUG_CF_007: the Angelus lays out as versicles, responses, refrains and a collect', () => {
  const angelus = prayerData.find((prayer) => prayer.id === 'angelus');
  assert.ok(angelus);
  const lines = prayerLayout(angelus.text);
  assert.equal(lines.filter((line) => line.kind === 'versicle').length, 4);
  assert.equal(lines.filter((line) => line.kind === 'response').length, 4);
  assert.equal(lines.filter((line) => line.kind === 'refrain').length, 3);
  assert.deepEqual(lines.filter((line) => line.kind === 'heading').map((line) => line.text), ['Let us pray.']);
  assert.ok(lines.every((line) => !/^(V|R)\./.test(line.text)));
  assert.equal(isStructuredPrayer(angelus.text), true);
  const ourFather = prayerData.find((prayer) => prayer.id === 'our-father');
  assert.ok(ourFather);
  assert.equal(isStructuredPrayer(ourFather.text), false);
  assert.equal(prayerLayout(ourFather.text).length, 1);
});

// ---------- BUG_CF_011: saint heading repeated ----------

test('BUG_CF_011: Learn more does not repeat the saint name or the feast and patronage lines', () => {
  const saints = readJson<{ id: string; name: string; master?: { body?: string } | null }[]>('saints.json');
  const seton = saints.find((saint) => saint.name === 'Saint Elizabeth Ann Seton');
  assert.ok(seton?.master?.body);
  const more = saintMoreMarkdown(seton.master.body, seton.name);
  assert.doesNotMatch(more, /^#\s+Saint Elizabeth Ann Seton/m);
  assert.doesNotMatch(more, /\*\*Feast:\*\*/);
  assert.doesNotMatch(more, /\*\*Patronage/);
  assert.match(more, /## Summary/);
  assert.match(more, /\*\*Lived:\*\*/);
  let repeated = 0;
  for (const saint of saints) {
    const body = saint.master?.body;
    if (!body) continue;
    if (new RegExp('^#{1,6}\\s+' + saint.name.replace(/[.*+?^()|[\]\\{}$]/g, '\\$&') + '\\s*$', 'm').test(saintMoreMarkdown(body, saint.name))) repeated += 1;
  }
  assert.equal(repeated, 0);
});

// ---------- BUG_CF_001 / BUG_CF_002: onboarding ----------

test('BUG_CF_001: a draft child can be removed but one row always stays', () => {
  assert.deepEqual(removeDraftChild(['A', 'B', 'C'], 1), ['A', 'C']);
  assert.deepEqual(removeDraftChild(['A'], 0), ['A']);
  assert.deepEqual(removeDraftChild(['A', 'B'], 5), ['A', 'B']);
});

test('BUG_CF_002: Back steps to the previous onboarding step and only leaves from step 1', () => {
  assert.equal(previousStep(2), 1);
  assert.equal(previousStep(1), 0);
  assert.equal(previousStep(0), 'exit');
});
