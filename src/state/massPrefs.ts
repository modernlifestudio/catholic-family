import AsyncStorage from '@react-native-async-storage/async-storage';

import { syncedStorage } from './syncSignal';

export const MASS_PREFS_KEY = 'catholic-family-mass-prefs-v1';
export type MassPrefs = { keepAwake: boolean; largeText?: boolean };

export async function loadMassPrefs(): Promise<MassPrefs> {
  try {
    const raw = await AsyncStorage.getItem(MASS_PREFS_KEY);
    return { keepAwake: false, ...(raw ? (JSON.parse(raw) as Partial<MassPrefs>) : {}) };
  } catch {
    return { keepAwake: false };
  }
}

export async function saveMassPrefs(prefs: MassPrefs): Promise<void> {
  await syncedStorage.setItem(MASS_PREFS_KEY, JSON.stringify(prefs)).catch(() => undefined);
}
