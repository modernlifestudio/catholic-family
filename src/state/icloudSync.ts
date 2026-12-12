import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppState } from 'react-native';
import { ICloudSyncEngine, type SyncResult } from '../logic/icloudSync';
import { nativeICloud, remoteKVS } from './icloudKVStore';
import { clearAccountBackup, clearPasswordHash, getPasswordHash, setPasswordHash } from './storage';
import { notifyRemoteApplied, onSyncRequest } from './syncSignal';

const engine = new ICloudSyncEngine(AsyncStorage, remoteKVS(), {
  get: (email) => getPasswordHash(email),
  set: (email, hash) => setPasswordHash(email, hash),
  clear: async (email) => {
    await clearPasswordHash(email);
    await clearAccountBackup(email);
  },
});

const PUSH_DELAY_MS = 1500;
let timer: ReturnType<typeof setTimeout> | null = null;
let started = false;

export const icloudAvailable = engine.available;

/** Pull, merge and push now. Never throws; a no-op where iCloud is unavailable. */
export async function syncICloudNow(): Promise<SyncResult> {
  const result = await engine.sync();
  notifyRemoteApplied(result.changedKeys);
  return result;
}

function schedule(): void {
  if (!engine.available) return;
  if (timer) clearTimeout(timer);
  timer = setTimeout(() => {
    timer = null;
    void syncICloudNow();
  }, PUSH_DELAY_MS);
}

/** Starts iCloud sync for the app session: launch, foreground, external changes and local writes. */
export function startICloudSync(): () => void {
  if (!engine.available || started) return () => undefined;
  started = true;
  const subs: { remove(): void }[] = [];
  subs.push(AppState.addEventListener('change', (state) => state === 'active' && void syncICloudNow()));
  const offRequest = onSyncRequest(schedule);
  try {
    if (nativeICloud) subs.push(nativeICloud.addListener('onChange', () => void syncICloudNow()));
  } catch {
    // Without change events the app still syncs on launch, foreground and local writes.
  }
  return () => {
    started = false;
    offRequest();
    subs.forEach((sub) => sub.remove());
    if (timer) clearTimeout(timer);
  };
}
