import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import {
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

test('Build 22: the free device Premium preview is gone, so the free tier starts on day 1', () => {
  assert.doesNotMatch(src('logic/conversion.ts'), /previewActive|startPreview|previewBannerText|PREVIEW_DAYS/);
  assert.doesNotMatch(src('state/conversionStore.ts'), /cf_premium_preview_v1|beginPreview|devicePreviewActive|startPreview/);
  assert.match(src('state/FamilyContext.tsx'), /isPremium: family \? premiumActive\(family\) : false/);
  assert.doesNotMatch(src('state/FamilyContext.tsx'), /devicePreviewActive/);
  assert.doesNotMatch(src('app/trial.tsx'), /beginPreview|noteFirstOpen/);
  assert.doesNotMatch(src('app/parents.tsx'), /parents-preview-banner|previewBannerText/);
  assert.doesNotMatch(src('app/_layout.tsx'), /PreviewEndGate/);
  assert.equal(existsSync(new URL('../components/PreviewEndGate.tsx', import.meta.url)), false);
  for (const f of ['app/parents.tsx', 'app/trial.tsx', 'logic/conversion.ts']) assert.doesNotMatch(src(f), /\bAI\b|artificial intelligence/);
});
