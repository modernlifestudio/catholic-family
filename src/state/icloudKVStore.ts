import { requireOptionalNativeModule, type EventSubscription } from 'expo';
import { Platform } from 'react-native';
import type { RemoteKVS } from '../logic/icloudSync';

type NativeICloudKVStore = {
  isSignedIn(): boolean;
  getString(key: string): Promise<string | null>;
  setString(key: string, value: string): Promise<void>;
  remove(key: string): Promise<void>;
  getAllKeys(): Promise<string[]>;
  getAll(prefix: string): Promise<Record<string, string>>;
  synchronize(): Promise<boolean>;
  addListener(event: 'onChange', listener: (event: { reason: number; keys: string[] }) => void): EventSubscription;
};

/** The native iCloud Key-Value store, or null on Android, web, Expo Go and tests. */
export const nativeICloud: NativeICloudKVStore | null =
  Platform.OS === 'ios' ? requireOptionalNativeModule<NativeICloudKVStore>('ICloudKVStore') : null;

export function remoteKVS(): RemoteKVS | null {
  const store = nativeICloud;
  if (!store) return null;
  return {
    getAll: (prefix) => store.getAll(prefix),
    setString: (key, value) => store.setString(key, value),
    remove: (key) => store.remove(key),
    synchronize: () => store.synchronize(),
  };
}
