import { addDays } from './dates';

/**
 * Build 19: gentle, opt-in local reminders. Nothing is on until a parent turns it on in
 * Parents Space > Reminders, and the iOS permission is only asked at that moment, never at launch.
 * The optional Premium reminder is off by default, fires at most once per Advent and once per Lent,
 * never to a family that already has Premium, and is never aimed at children.
 */
export type ReminderTime = { hour: number; minute: number };
export type ReminderPrefs = {
  morning: { on: boolean; time: ReminderTime };
  evening: { on: boolean; time: ReminderTime };
  /** Saturday evening, ready for Sunday Mass. */
  sundayPrep: { on: boolean; time: ReminderTime };
  /** The evening before a solemnity or major feast. */
  feasts: { on: boolean; time: ReminderTime };
  /** Optional: one gentle note as Advent and Lent begin about the 7-day free trial. Off by default. */
  premiumTips: { on: boolean };
};

export const DEFAULT_REMINDERS: ReminderPrefs = {
  morning: { on: false, time: { hour: 7, minute: 30 } },
  evening: { on: false, time: { hour: 19, minute: 0 } },
  sundayPrep: { on: false, time: { hour: 18, minute: 0 } },
  feasts: { on: false, time: { hour: 18, minute: 30 } },
  premiumTips: { on: false },
};

export const REMINDER_COPY = {
  morning: { title: 'Morning prayer', body: 'A one-minute family prayer is ready for today. Begin with the Sign of the Cross.' },
  evening: { title: 'Evening prayer', body: 'Before bed, a short prayer together: thank God for one good thing today.' },
  sundayPrep: { title: 'Ready for Sunday Mass', body: 'Tomorrow’s Gospel in two minutes, with one thing for the children to listen for.' },
  feast: (name: string) => ({ title: 'Tomorrow: ' + name, body: 'A feast for the whole family. Tap for a short prayer and a simple idea for the day.' }),
  premiumAdvent: { title: 'Advent begins this Sunday', body: 'If you would like every Advent day, story and game for your family, Premium is free for 7 days. No pressure, today’s prayer stays free.' },
  premiumLent: { title: 'Lent begins on Wednesday', body: 'If you would like every Lent day, story and game for your family, Premium is free for 7 days. No pressure, today’s prayer stays free.' },
};

export type PlannedReminder =
  | { id: string; kind: 'morning' | 'evening'; title: string; body: string; trigger: { type: 'daily'; hour: number; minute: number } }
  | { id: string; kind: 'sundayPrep'; title: string; body: string; trigger: { type: 'weekly'; weekday: number; hour: number; minute: number } }
  | { id: string; kind: 'feast' | 'premium'; title: string; body: string; trigger: { type: 'date'; date: string; hour: number; minute: number } };

/** iOS weekday numbering used by expo-notifications: 1 = Sunday ... 7 = Saturday. */
export const SATURDAY = 7;
export const MAX_FEAST_REMINDERS = 8;
export const MAX_PREMIUM_REMINDERS = 2;
export const FEAST_WINDOW_DAYS = 60;

export function clampTime(time: ReminderTime): ReminderTime {
  const hour = Math.max(0, Math.min(23, Math.round(time.hour)));
  const minute = Math.max(0, Math.min(55, Math.round(time.minute / 5) * 5));
  return { hour, minute };
}

export function stepTime(time: ReminderTime, minutes: number): ReminderTime {
  const total = (((time.hour * 60 + time.minute + minutes) % 1440) + 1440) % 1440;
  return clampTime({ hour: Math.floor(total / 60), minute: total % 60 });
}

export function formatTime(time: ReminderTime): string {
  return String(time.hour).padStart(2, '0') + ':' + String(time.minute).padStart(2, '0');
}

export function anyReminderOn(prefs: ReminderPrefs): boolean {
  return prefs.morning.on || prefs.evening.on || prefs.sundayPrep.on || prefs.feasts.on || prefs.premiumTips.on;
}

export type SeasonFn = (date: string) => string;
export type FeastFn = (date: string) => { name: string; rank: string } | null;

/** The first day of the next Advent and the next Lent within a year of today. */
export function nextSeasonStarts(today: string, seasonOn: SeasonFn): { advent: string | null; lent: string | null } {
  let advent: string | null = null;
  let lent: string | null = null;
  let prev = seasonOn(today);
  for (let i = 1; i <= 370 && (!advent || !lent); i += 1) {
    const day = addDays(today, i);
    const s = seasonOn(day);
    if (s !== prev) {
      if (s === 'advent' && !advent) advent = day;
      if (s === 'lent' && !lent) lent = day;
    }
    prev = s;
  }
  return { advent, lent };
}

/** Pure planner: what to schedule, given the prefs, Premium status and the Church calendar. */
export function planReminders(input: {
  prefs: ReminderPrefs;
  today: string;
  isPremium: boolean;
  seasonOn: SeasonFn;
  feastOn: FeastFn;
}): PlannedReminder[] {
  const { prefs, today, isPremium } = input;
  const out: PlannedReminder[] = [];
  if (prefs.morning.on) {
    const t = clampTime(prefs.morning.time);
    out.push({ id: 'cf-morning', kind: 'morning', ...REMINDER_COPY.morning, trigger: { type: 'daily', ...t } });
  }
  if (prefs.evening.on) {
    const t = clampTime(prefs.evening.time);
    out.push({ id: 'cf-evening', kind: 'evening', ...REMINDER_COPY.evening, trigger: { type: 'daily', ...t } });
  }
  if (prefs.sundayPrep.on) {
    const t = clampTime(prefs.sundayPrep.time);
    out.push({ id: 'cf-sunday', kind: 'sundayPrep', ...REMINDER_COPY.sundayPrep, trigger: { type: 'weekly', weekday: SATURDAY, ...t } });
  }
  if (prefs.feasts.on) {
    const t = clampTime(prefs.feasts.time);
    let count = 0;
    for (let i = 1; i <= FEAST_WINDOW_DAYS && count < MAX_FEAST_REMINDERS; i += 1) {
      const day = addDays(today, i);
      const feast = input.feastOn(day);
      if (!feast || (feast.rank !== 'solemnity' && feast.rank !== 'feast')) continue;
      if (new Date(day + 'T00:00:00Z').getUTCDay() === 0) continue; // Sundays are covered by Sunday prep.
      out.push({ id: 'cf-feast-' + day, kind: 'feast', ...REMINDER_COPY.feast(feast.name), trigger: { type: 'date', date: addDays(day, -1), ...t } });
      count += 1;
    }
  }
  if (prefs.premiumTips.on && !isPremium) {
    const starts = nextSeasonStarts(today, input.seasonOn);
    const notes: PlannedReminder[] = [];
    if (starts.advent) notes.push({ id: 'cf-premium-advent-' + starts.advent, kind: 'premium', ...REMINDER_COPY.premiumAdvent, trigger: { type: 'date', date: addDays(starts.advent, -2), hour: 10, minute: 0 } });
    if (starts.lent) notes.push({ id: 'cf-premium-lent-' + starts.lent, kind: 'premium', ...REMINDER_COPY.premiumLent, trigger: { type: 'date', date: addDays(starts.lent, -2), hour: 10, minute: 0 } });
    out.push(...notes.filter((n) => n.trigger.type === 'date' && n.trigger.date > today).slice(0, MAX_PREMIUM_REMINDERS));
  }
  return out;
}
