import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Crypto from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';
import type { FamilyData } from '../logic/family';
import { passwordMaterial } from '../logic/family';
import { isSecureStoreKey, legacyPasswordStorageKey, passwordStorageKey } from '../logic/storageKey';

const DATA_KEY = 'catholic-family-data-v1';

type StoreShape = {
  sessionEmail: string | null;
  accounts: Record<string, FamilyData>;
};

const emptyStore = (): StoreShape => ({ sessionEmail: null, accounts: {} });

function withTimeout<T>(work: Promise<T>, ms: number, label: string): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`${label} timed out`)), ms);
    work.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (error: unknown) => {
        clearTimeout(timer);
        reject(error instanceof Error ? error : new Error(String(error)));
      },
    );
  });
}

async function secureAvailable(): Promise<boolean> {
  try {
    return await withTimeout(SecureStore.isAvailableAsync(), 2000, 'Secure storage');
  } catch {
    return false;
  }
}

async function readKey(key: string): Promise<string | null> {
  if (isSecureStoreKey(key) && (await secureAvailable())) {
    try {
      const secure = await withTimeout(SecureStore.getItemAsync(key), 4000, 'Secure storage');
      if (secure) return secure;
    } catch {
      // The keychain can reject a key. The AsyncStorage copy is still valid.
    }
  }
  try {
    return await withTimeout(AsyncStorage.getItem(key), 4000, 'Saving');
  } catch {
    return null;
  }
}

async function clearLegacy(email: string): Promise<void> {
  const legacy = legacyPasswordStorageKey(email);
  if (legacy === passwordStorageKey(email)) return;
  if (isSecureStoreKey(legacy) && (await secureAvailable())) {
    try {
      await withTimeout(SecureStore.deleteItemAsync(legacy), 4000, 'Secure storage');
    } catch {
      // The new key is already stored.
    }
  }
  await AsyncStorage.removeItem(legacy).catch(() => undefined);
}

export async function hashPassword(email: string, password: string): Promise<string> {
  return Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, passwordMaterial(email, password));
}

export async function setPasswordHash(email: string, hash: string): Promise<void> {
  const key = passwordStorageKey(email);
  let stored = false;
  if (await secureAvailable()) {
    try {
      await withTimeout(SecureStore.setItemAsync(key, hash), 4000, 'Secure storage');
      await AsyncStorage.removeItem(key).catch(() => undefined);
      stored = true;
    } catch {
      // Keychain rejected or stalled. Fall back so onboarding can finish.
    }
  }
  if (!stored) {
    await withTimeout(AsyncStorage.setItem(key, hash), 4000, 'Saving');
  }
  await clearLegacy(email);
}

export async function getPasswordHash(email: string): Promise<string | null> {
  const current = await readKey(passwordStorageKey(email));
  if (current) return current;
  const legacy = await readKey(legacyPasswordStorageKey(email));
  if (!legacy) return null;
  try {
    await setPasswordHash(email, legacy);
  } catch {
    // Sign-in can still use the legacy copy.
  }
  return legacy;
}

export async function clearPasswordHash(email: string): Promise<void> {
  const key = passwordStorageKey(email);
  if (await secureAvailable()) {
    try {
      await withTimeout(SecureStore.deleteItemAsync(key), 4000, 'Secure storage');
    } catch {
      // Still remove the fallback copy.
    }
  }
  await AsyncStorage.removeItem(key);
  await clearLegacy(email);
}

export async function loadStore(): Promise<StoreShape> {
  try {
    const raw = await AsyncStorage.getItem(DATA_KEY);
    if (!raw) return emptyStore();
    const parsed = JSON.parse(raw) as StoreShape;
    if (!parsed || typeof parsed !== 'object' || !parsed.accounts) return emptyStore();
    return {
      sessionEmail: parsed.sessionEmail ?? null,
      accounts: parsed.accounts,
    };
  } catch {
    return emptyStore();
  }
}

export async function saveStore(store: StoreShape): Promise<void> {
  await withTimeout(AsyncStorage.setItem(DATA_KEY, JSON.stringify(store)), 4000, 'Saving');
}

export async function deleteEverything(): Promise<void> {
  const store = await loadStore();
  await Promise.all(Object.keys(store.accounts).map((email) => clearPasswordHash(email)));
  await AsyncStorage.removeItem(DATA_KEY);
}
