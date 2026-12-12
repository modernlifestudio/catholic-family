import AsyncStorage from '@react-native-async-storage/async-storage';
import { syncedStorage } from './syncSignal';
import type { SavedColouring } from '../colouring/engine';

export const COLOURING_KEY = 'catholic-family-colouring-v1';

export async function loadColouring(): Promise<SavedColouring> {
  try {
    const raw = await AsyncStorage.getItem(COLOURING_KEY);
    return raw ? (JSON.parse(raw) as SavedColouring) : {};
  } catch {
    return {};
  }
}

export async function storeColouring(saved: SavedColouring): Promise<void> {
  await syncedStorage.setItem(COLOURING_KEY, JSON.stringify(saved)).catch(() => undefined);
}
