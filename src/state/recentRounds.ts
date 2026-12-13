import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useState } from 'react';
import { rememberRecent } from '../logic/kidGames';

const KEY = 'catholic-family-recent-rounds-v1';
type Store = Record<string, string[]>;

async function loadAll(): Promise<Store> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Store) : {};
  } catch {
    return {};
  }
}

/** Build 20: the rounds a child played recently, per game, so the next round always starts fresh. */
export function useRecentRounds(key: string) {
  const [state, setState] = useState<{ key: string; ready: boolean; recent: string[] }>({ key, ready: false, recent: [] });
  useEffect(() => {
    let live = true;
    setState({ key, ready: false, recent: [] });
    void loadAll().then((all) => { if (live) setState({ key, ready: true, recent: all[key] ?? [] }); });
    return () => { live = false; };
  }, [key]);
  const remember = useCallback(
    (ids: string[], cap: number) => {
      setState((current) => {
        const next = rememberRecent(current.recent, ids, cap);
        void loadAll().then((all) => AsyncStorage.setItem(KEY, JSON.stringify({ ...all, [key]: next })).catch(() => undefined));
        return { ...current, recent: next };
      });
    },
    [key],
  );
  return { ready: state.ready && state.key === key, recent: state.recent, remember };
}
