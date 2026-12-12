import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useState } from 'react';
import { onRemoteApplied, syncedStorage } from './syncSignal';
import { toggleNovenaDay, toggleSpy, type NovenaProgress, type SpyState } from '../logic/uxWave2';

export const NOVENA_KEY = 'catholic-family-novenas-v1';
export const SPY_KEY = 'catholic-family-ispy-v1';

async function loadJson<T>(key: string, fallback: T): Promise<T> {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function useStored<T>(key: string, fallback: T) {
  const [value, setValue] = useState<T>(fallback);
  useEffect(() => {
    void loadJson(key, fallback).then(setValue);
    return onRemoteApplied((keys) => {
      if (keys.includes(key)) void loadJson(key, fallback).then(setValue);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  const commit = useCallback(
    (recipe: (current: T) => T) =>
      setValue((current) => {
        const next = recipe(current);
        void syncedStorage.setItem(key, JSON.stringify(next)).catch(() => undefined);
        return next;
      }),
    [key],
  );
  return [value, commit] as const;
}

/** Which novena days the family has prayed, kept in step across the family's devices through iCloud. */
export function useNovenaProgress() {
  const [progress, commit] = useStored<NovenaProgress>(NOVENA_KEY, {});
  return {
    progress,
    toggle: (novenaId: string, day: number) => commit((p) => toggleNovenaDay(p, novenaId, day)),
    restart: (novenaId: string) => commit((p) => ({ ...p, [novenaId]: [] })),
  };
}

/** I Spy at Mass ticks for one Sunday, on this device only. */
export function useSpyState() {
  const [state, commit] = useStored<SpyState>(SPY_KEY, { date: '', spotted: [] });
  return {
    state,
    toggle: (date: string, id: string) => commit((s) => toggleSpy(s, date, id)),
    clear: (date: string) => commit(() => ({ date, spotted: [] })),
  };
}
