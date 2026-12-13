import { addDays, daysBetween } from './dates';

/**
 * Build 21 conversion tweaks, kept pure so tests can check every rule.
 * 1. Plan choice and wording on the first-open screen.
 * 2. Day-5 reminder for the yearly Apple free trial.
 * 3. A free 7-day Premium preview on this device, counted from first open.
 */

export type PlanId = 'annual' | 'monthly';

export const TRIAL_ANNUAL_CTA = 'Start 7-Day Free Trial';
export const TRIAL_MONTHLY_CTA = 'Subscribe monthly';
export const SAVE_BADGE = 'Save 50%';

export function trialCta(plan: PlanId): string {
  return plan === 'annual' ? TRIAL_ANNUAL_CTA : TRIAL_MONTHLY_CTA;
}

export function trialPlanLine(plan: PlanId, annualPrice: string, monthlyPrice: string): string {
  return plan === 'annual' ? '7 days free, then ' + annualPrice + ' a year' : monthlyPrice + ' a month';
}

/** Apple's required renewal wording, changing with the chosen plan. */
export function trialSmallPrint(plan: PlanId, annualPrice: string, monthlyPrice: string): string {
  if (plan === 'annual') {
    return 'Free for 7 days, then ' + annualPrice + ' a year. Renews automatically unless cancelled at least 24 hours before the trial ends. Cancel any time in your Apple ID settings.';
  }
  return monthlyPrice + ' a month. Renews automatically unless cancelled at least 24 hours before the end of the current period. Cancel any time in your Apple ID settings.';
}

/* ---------- Day-5 trial reminder ---------- */

export const TRIAL_REMINDER_ID = 'cf-trial-day5';
export const TRIAL_REMINDER_TITLE = 'Catholic Family';
export const TRIAL_REMINDER_BODY = 'Your Catholic Family free trial ends in 2 days. Manage it any time in your Apple ID settings.';
export const TRIAL_REMINDER_HOUR = 10;

export type TrialReminder = { startedOn: string; dueOn: string };

/** Due on day 5 of a 7-day trial (start day counts as day 1). */
export function trialReminderFor(startedOn: string): TrialReminder {
  return { startedOn, dueOn: addDays(startedOn, 4) };
}

/** Keep the reminder only while the yearly trial is still running and its day has not passed. */
export function trialReminderStillWanted(reminder: TrialReminder | null, subscription: { plan: string; status: string }, today: string): boolean {
  if (!reminder) return false;
  if (subscription.status !== 'trial') return false;
  return reminder.dueOn >= today;
}

/* ---------- Free Premium preview ---------- */

export const PREVIEW_DAYS = 7;

export type PreviewRecord = {
  /** Day the family first opened the app (the first-open screen). */
  firstOpenOn: string;
  /** Day "Continue with Free" was tapped, if it was. */
  startedOn: string | null;
  /** The end-of-preview Premium page has been shown once. */
  endShown: boolean;
};

export function previewEndsOn(record: PreviewRecord): string {
  return addDays(record.firstOpenOn, PREVIEW_DAYS);
}

export function previewActive(record: PreviewRecord | null, today: string): boolean {
  if (!record || !record.startedOn) return false;
  return today < previewEndsOn(record);
}

/** Days left, counting today: 7 on the first day, 1 on the last day, 0 once it has ended. */
export function previewDaysLeft(record: PreviewRecord | null, today: string): number {
  if (!previewActive(record, today) || !record) return 0;
  return Math.max(1, daysBetween(today, previewEndsOn(record)));
}

export function previewBannerText(record: PreviewRecord | null, today: string): string | null {
  const left = previewDaysLeft(record, today);
  if (!left) return null;
  return 'Premium preview: ' + left + (left === 1 ? ' day left' : ' days left');
}

/** Record first open once. A later open (or reinstall that restores the keychain copy) never moves the date. */
export function recordFirstOpen(record: PreviewRecord | null, today: string): PreviewRecord {
  return record ?? { firstOpenOn: today, startedOn: null, endShown: false };
}

/** Start the preview only if it was never started and the 7 days from first open have not run out. */
export function startPreview(record: PreviewRecord | null, today: string): PreviewRecord {
  const base = recordFirstOpen(record, today);
  if (base.startedOn) return base;
  if (today >= previewEndsOn(base)) return base;
  return { ...base, startedOn: today };
}

/** The preview ran and has now ended, and the Premium page has not yet been shown for it. */
export function previewEndDue(record: PreviewRecord | null, today: string): boolean {
  if (!record || !record.startedOn || record.endShown) return false;
  return today >= previewEndsOn(record);
}
