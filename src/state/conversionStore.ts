import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { localIso } from '../logic/dates';
import {
  trialReminderFor,
  trialReminderStillWanted,
  TRIAL_REMINDER_BODY,
  TRIAL_REMINDER_HOUR,
  TRIAL_REMINDER_ID,
  TRIAL_REMINDER_TITLE,
  type TrialReminder,
} from '../logic/conversion';

/**
 * Build 21: device-held conversion state.
 * Build 22 removed the free device Premium preview: the free tier starts on day 1 and nothing here grants Premium.
 * The day-5 reminder for the yearly Apple trial is kept in AsyncStorage.
 */
const TRIAL_REMINDER_KEY = 'cf_trial_day5_v1';

async function keychainGet(key: string): Promise<string | null> {
  if (Platform.OS === 'web') return null;
  try {
    if (!(await SecureStore.isAvailableAsync())) return null;
    return await SecureStore.getItemAsync(key);
  } catch {
    return null;
  }
}
async function keychainSet(key: string, value: string): Promise<void> {
  if (Platform.OS === 'web') return;
  try {
    if (await SecureStore.isAvailableAsync()) await SecureStore.setItemAsync(key, value);
  } catch {
    // The AsyncStorage copy still holds it.
  }
}

async function readJson<T>(key: string, keychain: boolean): Promise<T | null> {
  let raw: string | null = keychain ? await keychainGet(key) : null;
  if (!raw) raw = await AsyncStorage.getItem(key).catch(() => null);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}
async function writeJson(key: string, value: unknown, keychain: boolean): Promise<void> {
  const raw = JSON.stringify(value);
  await AsyncStorage.setItem(key, raw).catch(() => undefined);
  if (keychain) await keychainSet(key, raw);
}

/* ---------- Day-5 yearly trial reminder ---------- */

type NotificationsModule = typeof import('expo-notifications');
function notifications(): NotificationsModule | null {
  if (Platform.OS === 'web') return null;
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    return require('expo-notifications') as NotificationsModule;
  } catch {
    return null;
  }
}

export async function loadTrialReminder(): Promise<TrialReminder | null> {
  return readJson<TrialReminder>(TRIAL_REMINDER_KEY, false);
}

async function scheduleTrialReminder(reminder: TrialReminder): Promise<void> {
  const n = notifications();
  if (!n) return;
  const [y, m, d] = reminder.dueOn.split('-').map(Number);
  const when = new Date(y, m - 1, d, TRIAL_REMINDER_HOUR, 0);
  if (when.getTime() <= Date.now()) return;
  await n.cancelScheduledNotificationAsync(TRIAL_REMINDER_ID).catch(() => undefined);
  await n.scheduleNotificationAsync({
    identifier: TRIAL_REMINDER_ID,
    content: { title: TRIAL_REMINDER_TITLE, body: TRIAL_REMINDER_BODY, data: { reminder: 'trial' } },
    trigger: { type: n.SchedulableTriggerInputTypes.DATE, date: when },
  });
}

/**
 * Called after a yearly purchase. Only schedules when notifications are already allowed, or when iOS has
 * not asked yet (asked once here, after the parent chose the trial, never at launch). A refusal schedules nothing.
 */
export async function startTrialReminder(startedOn = localIso()): Promise<boolean> {
  const n = notifications();
  if (!n) return false;
  try {
    let perm = await n.getPermissionsAsync();
    if (!perm.granted && perm.canAskAgain) perm = await n.requestPermissionsAsync({ ios: { allowAlert: true, allowSound: true, allowBadge: false } });
    if (!perm.granted) return false;
    const reminder = trialReminderFor(startedOn);
    await writeJson(TRIAL_REMINDER_KEY, reminder, false);
    await scheduleTrialReminder(reminder);
    return true;
  } catch {
    return false;
  }
}

export async function cancelTrialReminder(): Promise<void> {
  await AsyncStorage.removeItem(TRIAL_REMINDER_KEY).catch(() => undefined);
  const n = notifications();
  if (n) await n.cancelScheduledNotificationAsync(TRIAL_REMINDER_ID).catch(() => undefined);
}

/** After reminders are re-planned (which clears every scheduled notification), put the trial reminder back if it is still wanted. */
export async function keepTrialReminder(subscription: { plan: string; status: string }, today = localIso()): Promise<void> {
  const reminder = await loadTrialReminder();
  if (!reminder) return;
  if (!trialReminderStillWanted(reminder, subscription, today)) return cancelTrialReminder();
  const n = notifications();
  if (!n) return;
  try {
    const perm = await n.getPermissionsAsync();
    if (perm.granted) await scheduleTrialReminder(reminder);
  } catch {
    // A convenience only.
  }
}
