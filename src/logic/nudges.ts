/**
 * Build 19: the in-app Premium nudge, modelled on Catholic Prayer Life's upgrade prompt.
 * It appears on the Home screen after the third free story or prayer, or the third tap on a
 * locked item. Never to Premium families, never twice in one day, and after the first time only
 * on day 3, day 7 and then at most once a week. Dismissing it is always one tap.
 */
export type NudgeState = {
  lockedTaps: number;
  freeOpens: number;
  firstShownDay: string | null;
  lastShownDay: string | null;
  shownCount: number;
};

export const NUDGE_THRESHOLD = 3;
export const EMPTY_NUDGES: NudgeState = { lockedTaps: 0, freeOpens: 0, firstShownDay: null, lastShownDay: null, shownCount: 0 };

function dayDiff(a: string, b: string): number {
  return Math.round((Date.parse(a + 'T00:00:00Z') - Date.parse(b + 'T00:00:00Z')) / 86400000);
}

export function capAllows(state: NudgeState, today: string): boolean {
  if (state.shownCount <= 0 || !state.firstShownDay) return true;
  if (state.lastShownDay === today) return false;
  const dayNumber = dayDiff(today, state.firstShownDay) + 1;
  if (state.shownCount === 1) return dayNumber >= 3;
  if (state.shownCount === 2) return dayNumber >= 7;
  return !state.lastShownDay || dayDiff(today, state.lastShownDay) >= 7;
}

export function shouldShowNudge(state: NudgeState | undefined, isPremium: boolean, today: string): boolean {
  if (isPremium) return false;
  const s = state ?? EMPTY_NUDGES;
  if (s.lockedTaps < NUDGE_THRESHOLD && s.freeOpens < NUDGE_THRESHOLD) return false;
  return capAllows(s, today);
}

export function markNudgeShown(state: NudgeState | undefined, today: string): NudgeState {
  const s = state ?? EMPTY_NUDGES;
  return { ...s, firstShownDay: s.firstShownDay ?? today, lastShownDay: today, shownCount: s.shownCount + 1 };
}

export function countLockedTap(state: NudgeState | undefined): NudgeState {
  const s = state ?? EMPTY_NUDGES;
  return { ...s, lockedTaps: s.lockedTaps + 1 };
}

export function countFreeOpen(state: NudgeState | undefined): NudgeState {
  const s = state ?? EMPTY_NUDGES;
  return { ...s, freeOpens: s.freeOpens + 1 };
}

export const NUDGE_COPY = {
  title: 'Enjoying family prayer time?',
  body: 'Premium opens all 156 Bible stories for each age, every game and the whole family year. Try it free for 7 days.',
  action: 'See what Premium unlocks',
  dismiss: 'Not now',
};
