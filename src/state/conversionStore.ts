import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { localIso } from '../logic/dates';
import {
  previewActive,
  previewEndDue,
  recordFirstOpen,
  startPreview,
  trialReminderFor,
  trialReminderStillWanted,
  TRIAL_REMINDER_BODY,
  TRIAL_REMINDER_HOUR,
  TRIAL_REMINDER_ID,
  TRIAL_REMINDER_TITLE,
  type PreviewRecord,
  type TrialReminder,
} from '../logic/conversion';

/**
 * Build 21: device-held conversion state.
 * The Premium preview record is kept in the iOS keychain (SecureStore), which survives deleting and
 * reinstalling the app, with an AsyncStorage copy for the web preview. So a reinstall does not restart it.
 */
const PREVIEW_KEY = 'cf_premium_preview_v1';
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

type Listener = () => void;
const listeners = new Set<Listener>();
let previewCache: PreviewRecord | null | undefined;
let loading: Promise<void> | null = null;

function emit() {
  for (const l of listeners) l();
}

export function subscribeConversion(listener: Listener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function loadPreview(): Promise<void> {
  if (!loading) {
    loading = readJson<PreviewRecord>(PREVIEW_KEY, true).then((r) => {
      previewCache = r && typeof r.firstOpenOn === 'string' ? r : null;
      emit();
    });
  }
  return loading;
}

export function currentPreview(): PreviewRecord | null {
  return previewCache ?? null;
}
export function previewLoaded(): boolean {
  return previewCache !== undefined;
}

async function savePreview(next: PreviewRecord) {
  previewCache = next;
  emit();
  await writeJson(PREVIEW_KEY, next, true);
}

export async function noteFirstOpen(today = localIso()): Promise<void> {
  await loadPreview();
  const next = recordFirstOpen(currentPreview(), today);
  if (next !== currentPreview()) await savePreview(next);
}

/** "Continue with Free": start the device Premium preview (no Apple ID, no purchase). */
export async function beginPreview(today = localIso()): Promise<void> {
  await loadPreview();
  const next = startPreview(currentPreview(), today);
  if (JSON.stringify(next) !== JSON.stringify(currentPreview())) await savePreview(next);
}

export async function markPreviewEndShown(): Promise<void> {
  await loadPreview();
  const r = currentPreview();
  if (r && !r.endShown) await savePreview({ ...r, endShown: true });
}

export function devicePreviewActive(today = localIso()): boolean {
  return previewActive(currentPreview(), today);
}
export function devicePreviewEndDue(today = localIso()): boolean {
  return previewEndDue(currentPreview(), today);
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
