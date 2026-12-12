import AsyncStorage from '@react-native-async-storage/async-storage';

type Listener = (keys: string[]) => void;

const requestListeners = new Set<() => void>();
const appliedListeners = new Set<Listener>();

/** Ask the iCloud sync to push soon (debounced by the sync service). */
export function requestSync(): void {
  requestListeners.forEach((listener) => listener());
}

export function onSyncRequest(listener: () => void): () => void {
  requestListeners.add(listener);
  return () => requestListeners.delete(listener);
}

/** Called by the sync service after changes from another device were written to this device. */
export function notifyRemoteApplied(keys: string[]): void {
  if (keys.length) appliedListeners.forEach((listener) => listener(keys));
}

export function onRemoteApplied(listener: Listener): () => void {
  appliedListeners.add(listener);
  return () => appliedListeners.delete(listener);
}

/** AsyncStorage that also schedules an iCloud push after each write. */
export const syncedStorage = {
  getItem: (key: string) => AsyncStorage.getItem(key),
  setItem: async (key: string, value: string) => {
    await AsyncStorage.setItem(key, value);
    requestSync();
  },
  removeItem: async (key: string) => {
    await AsyncStorage.removeItem(key);
    requestSync();
  },
};
