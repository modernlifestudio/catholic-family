import AsyncStorage from '@react-native-async-storage/async-storage';
import { bump, type Rotation } from '../logic/gameDecks';

const KEY = 'catholic-family-game-rotation-v1';

export async function loadRotation(key: string): Promise<number> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    return raw ? ((JSON.parse(raw) as Rotation)[key] ?? 0) : 0;
  } catch {
    return 0;
  }
}

export async function bumpRotation(key: string): Promise<number> {
  let rotation: Rotation = {};
  try {
    const raw = await AsyncStorage.getItem(KEY);
    rotation = raw ? (JSON.parse(raw) as Rotation) : {};
  } catch {
    rotation = {};
  }
  const next = bump(rotation, key);
  await AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => undefined);
  return next[key];
}
