import { addDays } from './dates';

/**
 * Build 21 conversion tweaks, kept pure so tests can check every rule.
 * 1. Plan choice and wording on the first-open screen.
 * 2. Day-5 reminder for the yearly Apple free trial.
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
