import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  previewActive, previewBannerText, previewDaysLeft, previewEndDue, recordFirstOpen, startPreview,
  trialCta, trialPlanLine, trialReminderFor, trialReminderStillWanted, trialSmallPrint, TRIAL_REMINDER_BODY,
} from './conversion';

const root = new URL('../../src/', import.meta.url);
const src = (p: string) => readFileSync(new URL(p, root), 'utf8');

test('Build 21 conversion 1: first-open plan choice, Yearly preselected, button and small print follow the plan', () => {
  const trial = src('app/trial.tsx');
  assert.match(trial, /useState<PlanId>\('annual'\)/);
  assert.match(trial, /trial-plan-/);
  assert.match(trial, /purchasePlan\(chosen\)/);
  assert.match(trial, /SAVE_BADGE/);
  for (const keep of [/Continue with Free/, /requireParent/, /Terms/, /Privacy/]) assert.match(trial, keep);
  assert.equal(trialCta('annual'), 'Start 7-Day Free Trial');
  assert.equal(trialCta('monthly'), 'Subscribe monthly');
  assert.equal(trialPlanLine('annual', '£29.99', '£4.99'), '7 days free, then £29.99 a year');
  assert.equal(trialPlanLine('monthly', '£29.99', '£4.99'), '£4.99 a month');
  assert.match(trialSmallPrint('annual', '£29.99', '£4.99'), /Free for 7 days, then £29\.99 a year\. Renews automatically/);
  assert.match(trialSmallPrint('monthly', '£29.99', '£4.99'), /^£4\.99 a month\. Renews automatically/);
  assert.doesNotMatch(trialSmallPrint('monthly', '£29.99', '£4.99'), /free|trial/i);
  assert.match(trial, /useStorePrices/);
  assert.match(trial, /priceLine/);
});

test('Build 21 conversion 2: day-5 reminder, scheduled only after a yearly trial, cancelled on restore, never wiped by reminder sync', () => {
  assert.deepEqual(trialReminderFor('2026-12-13'), { startedOn: '2026-12-13', dueOn: '2026-12-17' });
  assert.equal(TRIAL_REMINDER_BODY, 'Your Catholic Family free trial ends in 2 days. Manage it any time in your Apple ID settings.');
  const r = trialReminderFor('2026-12-13');
  assert.equal(trialReminderStillWanted(r, { plan: 'annual', status: 'trial' }, '2026-12-15'), true);
  assert.equal(trialReminderStillWanted(r, { plan: 'annual', status: 'active' }, '2026-12-15'), false);
  assert.equal(trialReminderStillWanted(r, { plan: 'free', status: 'free' }, '2026-12-15'), false);
  assert.equal(trialReminderStillWanted(r, { plan: 'annual', status: 'trial' }, '2026-12-18'), false);
  const ctx = src('state/FamilyContext.tsx');
  assert.match(ctx, /startTrialReminder\(\)/);
  assert.match(ctx, /g\.introductory\)\) void startTrialReminder/);
  assert.match(ctx, /if \(!synced\.accepted\.some\(\(g\) => g\.introductory\)\) void cancelTrialReminder/);
  assert.doesNotMatch(src('logic/notify.ts'), /cancelAllScheduledNotificationsAsync/);
  const store = src('state/conversionStore.ts');
  assert.match(store, /canAskAgain/);
  assert.match(store, /if \(!perm\.granted\) return false/);
  const pkg = JSON.parse(readFileSync(new URL('../../package.json', import.meta.url), 'utf8'));
  assert.ok(pkg.dependencies['expo-notifications']);
});

test('Build 21 conversion 3: free Premium preview counted from first open, ends cleanly, shown once, kept across reinstall', () => {
  const first = recordFirstOpen(null, '2026-12-01');
  assert.equal(previewActive(first, '2026-12-01'), false, 'not started until Continue with Free');
  const started = startPreview(first, '2026-12-01');
  assert.equal(previewActive(started, '2026-12-01'), true);
  assert.equal(previewDaysLeft(started, '2026-12-01'), 7);
  assert.equal(previewBannerText(started, '2026-12-01'), 'Premium preview: 7 days left');
  assert.equal(previewBannerText(started, '2026-12-07'), 'Premium preview: 1 day left');
  assert.equal(previewActive(started, '2026-12-07'), true);
  assert.equal(previewActive(started, '2026-12-08'), false, 'falls back to free on day 8');
  assert.equal(previewBannerText(started, '2026-12-08'), null);
  assert.equal(previewEndDue(started, '2026-12-08'), true);
  assert.equal(previewEndDue({ ...started, endShown: true }, '2026-12-09'), false, 'paywall shown once');
  const late = startPreview(recordFirstOpen(null, '2026-12-01'), '2026-12-05');
  assert.equal(previewDaysLeft(late, '2026-12-05'), 3);
  const restored = recordFirstOpen(started, '2026-12-20');
  assert.equal(restored.firstOpenOn, '2026-12-01');
  assert.equal(previewActive(startPreview(restored, '2026-12-20'), '2026-12-20'), false);
  const neverStarted = recordFirstOpen(first, '2026-12-20');
  assert.equal(startPreview(neverStarted, '2026-12-20').startedOn, null);
  assert.match(src('state/conversionStore.ts'), /SecureStore\.setItemAsync/);
  assert.match(src('state/FamilyContext.tsx'), /premiumActive\(family\) \|\| devicePreviewActive\(\)/);
  assert.match(src('app/trial.tsx'), /void beginPreview\(\)/);
  assert.match(src('app/parents.tsx'), /parents-preview-banner/);
  assert.match(src('components/PreviewEndGate.tsx'), /router\.push\('\/paywall'\)/);
  for (const f of ['app/parents.tsx', 'app/trial.tsx', 'logic/conversion.ts']) assert.doesNotMatch(src(f), /\bAI\b|artificial intelligence/);
  assert.doesNotMatch(previewBannerText(started, '2026-12-02') ?? '', /trial|payment|Apple|charge/i);
});
