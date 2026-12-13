import { Platform } from 'react-native';
import { calendarMeta, regionDays } from '../calendar/load';
import { celebrationsOn, seasonOn } from '../calendar/litCal';
import { localIso } from './dates';
import { TRIAL_REMINDER_ID } from './conversion';
import { planReminders, type PlannedReminder, type ReminderPrefs } from './reminders';

type NotificationsModule = typeof import('expo-notifications');
let mod: NotificationsModule | null | undefined;
function notifications(): NotificationsModule | null {
  if (mod !== undefined) return mod;
  if (Platform.OS === 'web') return (mod = null);
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    mod = require('expo-notifications') as NotificationsModule;
  } catch {
    mod = null;
  }
  return mod;
}

function feastOn(date: string) {
  const list = celebrationsOn(date, calendarMeta(), regionDays('general') ?? {});
  return list[0] ? { name: list[0].name, rank: list[0].rank } : null;
}

/** Asks iOS once, only when a parent turns a reminder on. Never called at launch. */
export async function askPermission(): Promise<boolean> {
  const n = notifications();
  // Web preview only: there is no iOS permission sheet, so treat it as allowed.
  if (!n) return Platform.OS === 'web';
  try {
    const current = await n.getPermissionsAsync();
    if (current.granted) return true;
    const asked = await n.requestPermissionsAsync({ ios: { allowAlert: true, allowSound: true, allowBadge: false } });
    return asked.granted;
  } catch {
    return false;
  }
}

/** Replaces every Catholic Family reminder with the current plan. Silent when permission is missing. */
export async function syncReminders(prefs: ReminderPrefs, isPremium: boolean): Promise<PlannedReminder[]> {
  const plan = planReminders({ prefs, today: localIso(), isPremium, seasonOn, feastOn });
  const n = notifications();
  if (!n) return plan;
  try {
    // Build 21: clear only the reminders this planner owns, so the day-5 trial reminder is not wiped.
    const scheduled = await n.getAllScheduledNotificationsAsync();
    for (const item of scheduled) if (item.identifier.startsWith('cf-') && item.identifier !== TRIAL_REMINDER_ID) await n.cancelScheduledNotificationAsync(item.identifier);
    if (!plan.length) return plan;
    const perm = await n.getPermissionsAsync();
    if (!perm.granted) return plan;
    for (const r of plan) {
      const content = { title: r.title, body: r.body, data: { reminder: r.kind } };
      if (r.trigger.type === 'daily') {
        await n.scheduleNotificationAsync({ identifier: r.id, content, trigger: { type: n.SchedulableTriggerInputTypes.DAILY, hour: r.trigger.hour, minute: r.trigger.minute } });
      } else if (r.trigger.type === 'weekly') {
        await n.scheduleNotificationAsync({ identifier: r.id, content, trigger: { type: n.SchedulableTriggerInputTypes.WEEKLY, weekday: r.trigger.weekday, hour: r.trigger.hour, minute: r.trigger.minute } });
      } else {
        const [y, m, d] = r.trigger.date.split('-').map(Number);
        const when = new Date(y, m - 1, d, r.trigger.hour, r.trigger.minute);
        if (when.getTime() > Date.now()) await n.scheduleNotificationAsync({ identifier: r.id, content, trigger: { type: n.SchedulableTriggerInputTypes.DATE, date: when } });
      }
    }
  } catch {
    // Reminders are a convenience; a failure never blocks the app.
  }
  return plan;
}
