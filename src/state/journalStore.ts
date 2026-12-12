import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useState } from 'react';
import { onRemoteApplied, syncedStorage } from './syncSignal';
import { addJournalEntry, deleteJournalEntry, editJournalEntry, type JournalEntry } from '../logic/uxWave1';

export const JOURNAL_KEY = 'catholic-family-journal-v1';

export async function loadJournal(): Promise<JournalEntry[]> {
  try {
    const raw = await AsyncStorage.getItem(JOURNAL_KEY);
    return raw ? (JSON.parse(raw) as JournalEntry[]) : [];
  } catch {
    return [];
  }
}

export async function storeJournal(list: JournalEntry[]): Promise<void> {
  await syncedStorage.setItem(JOURNAL_KEY, JSON.stringify(list)).catch(() => undefined);
}

/** The prayer journal, saved on this device and in the family's own iCloud. */
export function useJournal() {
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  useEffect(() => {
    void loadJournal().then(setEntries);
    return onRemoteApplied((keys) => {
      if (keys.includes(JOURNAL_KEY)) void loadJournal().then(setEntries);
    });
  }, []);
  const commit = useCallback((recipe: (list: JournalEntry[]) => JournalEntry[]) => {
    setEntries((current) => {
      const next = recipe(current);
      void storeJournal(next);
      return next;
    });
  }, []);
  return {
    entries,
    add: (entry: Omit<JournalEntry, 'updatedAt'>) => commit((list) => addJournalEntry(list, entry, new Date().toISOString())),
    edit: (id: string, text: string) => commit((list) => editJournalEntry(list, id, text, new Date().toISOString())),
    remove: (id: string) => commit((list) => deleteJournalEntry(list, id)),
  };
}
