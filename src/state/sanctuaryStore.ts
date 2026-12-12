import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { localIso } from '../logic/dates';
import { syncedStorage } from './syncSignal';
import { EMPTY_SANCTUARY, recordLight, type SanctuaryReason, type SanctuaryState } from '../logic/sanctuary';

export const SANCTUARY_KEY = 'catholic-family-sanctuary-v1';

export async function loadSanctuary(): Promise<SanctuaryState> {
  try {
    const raw = await AsyncStorage.getItem(SANCTUARY_KEY);
    const parsed = raw ? (JSON.parse(raw) as SanctuaryState) : null;
    return parsed && Array.isArray(parsed.days) ? parsed : EMPTY_SANCTUARY;
  } catch {
    return EMPTY_SANCTUARY;
  }
}

/** Lights today's candle. Safe to call from anywhere a family prays; it never removes anything. */
export async function lightCandle(reason: SanctuaryReason, date: string = localIso()): Promise<SanctuaryState> {
  const next = recordLight(await loadSanctuary(), date, reason);
  await syncedStorage.setItem(SANCTUARY_KEY, JSON.stringify(next)).catch(() => undefined);
  return next;
}

export function useSanctuary(): { state: SanctuaryState; light: (reason: SanctuaryReason) => void } {
  const [state, setState] = useState<SanctuaryState>(EMPTY_SANCTUARY);
  useFocusEffect(
    useCallback(() => {
      let live = true;
      void loadSanctuary().then((s) => live && setState(s));
      return () => {
        live = false;
      };
    }, []),
  );
  const light = useCallback((reason: SanctuaryReason) => {
    void lightCandle(reason).then(setState);
  }, []);
  return { state, light };
}
