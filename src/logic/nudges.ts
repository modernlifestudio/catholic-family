/**
 * Build 19: the in-app Premium nudge, modelled on Catholic Prayer Life's upgrade prompt.
 * Build 22: it appears on the Home screen after the family has used the app on 3 different days
 * (not 3 opens), or after the third tap on a locked item. Never to Premium families, never twice in one day, and after the first time only
 * on day 3, day 7 and then at most once a week. Dismissing it is always one tap.
 */
export type NudgeState = {
  lockedTaps: number;
  freeOpens: number;
  firstShownDay: string | null;
  lastShownDay: string | null;
  shownCount: number;
  /** Build 22: distinct days with a free story or prayer opened. */
  activeDays?: number;
  lastActiveDay?: string | null;
  /** Build 22: the one-off "lovely start" card after the first free story or prayer. */
  firstWinShown?: boolean;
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
  if (s.lockedTaps < NUDGE_THRESHOLD && (s.activeDays ?? 0) < NUDGE_THRESHOLD) return false;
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

export function countFreeOpen(state: NudgeState | undefined, today?: string): NudgeState {
  const s = state ?? EMPTY_NUDGES;
  const newDay = !!today && s.lastActiveDay !== today;
  return {
    ...s,
    freeOpens: s.freeOpens + 1,
    activeDays: (s.activeDays ?? 0) + (newDay ? 1 : 0),
    lastActiveDay: newDay ? today : s.lastActiveDay ?? null,
  };
}

/** Build 22: show the "lovely start" card once, after the first free story or prayer, never with the nudge on the same day. */
export function shouldShowFirstWin(state: NudgeState | undefined, isPremium: boolean, today: string): boolean {
  if (isPremium) return false;
  const s = state ?? EMPTY_NUDGES;
  if (s.firstWinShown || s.freeOpens < 1) return false;
  return s.lastShownDay !== today;
}

export function markFirstWinShown(state: NudgeState | undefined): NudgeState {
  return { ...(state ?? EMPTY_NUDGES), firstWinShown: true };
}

export const NUDGE_COPY = {
  title: 'Enjoying family prayer time?',
  body: 'Premium opens every Sunday’s Mass for your child’s age, the whole Church year, all 156 stories and every game. Try it free for 7 days.',
  action: 'See what Premium unlocks',
  dismiss: 'Not now',
};
