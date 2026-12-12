import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Crypto from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';
import { accountTokenMaterial, backupPayload, BACKUP_MAX_CHUNKS, chunkString, familyFromBackup, uuidFromHex } from '../logic/accounts';
import type { OwnerLedger } from '../logic/entitlements';
import type { FamilyData } from '../logic/family';
import { passwordMaterial } from '../logic/family';
import { accountBackupKey, isSecureStoreKey, legacyPasswordStorageKey, OWNER_LEDGER_KEY, passwordStorageKey } from '../logic/storageKey';
import { requestSync } from './syncSignal';
import { SYNCED_KEYS } from '../logic/icloudSync';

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
  requestSync();
}

/* ---------- Keychain copies that survive an app reinstall (BUG_CF_012 / BUG_CF_013) ---------- */

async function secureSet(key: string, value: string): Promise<boolean> {
  if (!(await secureAvailable())) return false;
  try {
    await withTimeout(SecureStore.setItemAsync(key, value), 4000, 'Secure storage');
    return true;
  } catch {
    return false;
  }
}

async function secureGet(key: string): Promise<string | null> {
  if (!(await secureAvailable())) return null;
  try {
    return await withTimeout(SecureStore.getItemAsync(key), 4000, 'Secure storage');
  } catch {
    return null;
  }
}

async function secureDelete(key: string): Promise<void> {
  if (!(await secureAvailable())) return;
  try {
    await withTimeout(SecureStore.deleteItemAsync(key), 4000, 'Secure storage');
  } catch {
    // Nothing else to clean.
  }
}

async function writeChunked(baseKey: string, value: string): Promise<boolean> {
  const parts = chunkString(value);
  if (parts.length > BACKUP_MAX_CHUNKS) return false;
  const previous = Number((await secureGet(baseKey)) ?? '0') || 0;
  for (let index = 0; index < parts.length; index += 1) {
    if (!(await secureSet(`${baseKey}_${index}`, parts[index]))) return false;
  }
  if (!(await secureSet(baseKey, String(parts.length)))) return false;
  for (let index = parts.length; index < previous; index += 1) await secureDelete(`${baseKey}_${index}`);
  return true;
}

async function readChunked(baseKey: string): Promise<string | null> {
  const count = Number((await secureGet(baseKey)) ?? '0') || 0;
  if (count < 1 || count > BACKUP_MAX_CHUNKS) return null;
  const parts: string[] = [];
  for (let index = 0; index < count; index += 1) {
    const part = await secureGet(`${baseKey}_${index}`);
    if (part == null) return null;
    parts.push(part);
  }
  return parts.join('');
}

async function deleteChunked(baseKey: string): Promise<void> {
  const count = Number((await secureGet(baseKey)) ?? '0') || 0;
  for (let index = 0; index < Math.min(count, BACKUP_MAX_CHUNKS); index += 1) await secureDelete(`${baseKey}_${index}`);
  await secureDelete(baseKey);
}

/** Keep a copy of the household in the keychain so the account can be signed into after a reinstall. */
export async function saveAccountBackup(email: string, family: FamilyData): Promise<boolean> {
  return writeChunked(accountBackupKey(email), backupPayload(family));
}

export async function loadAccountBackup(email: string): Promise<FamilyData | null> {
  return familyFromBackup(await readChunked(accountBackupKey(email)), email);
}

export async function clearAccountBackup(email: string): Promise<void> {
  await deleteChunked(accountBackupKey(email));
}

/** True when this iPhone already holds an account for the email, even after a reinstall wiped AsyncStorage. */
export async function deviceAccountExists(email: string): Promise<boolean> {
  return (await getPasswordHash(email.trim().toLowerCase())) != null;
}

/** Stable per-account UUID used as the StoreKit appAccountToken. */
export async function accountToken(email: string): Promise<string> {
  const hex = await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, accountTokenMaterial(email));
  return uuidFromHex(hex);
}

export async function loadOwnerLedger(): Promise<OwnerLedger> {
  try {
    const raw = await readChunked(OWNER_LEDGER_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as OwnerLedger;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export async function saveOwnerLedger(ledger: OwnerLedger): Promise<void> {
  await writeChunked(OWNER_LEDGER_KEY, JSON.stringify(ledger));
}

export async function deleteEverything(): Promise<void> {
  const store = await loadStore();
  await Promise.all(
    Object.keys(store.accounts).map(async (email) => {
      await clearPasswordHash(email);
      await clearAccountBackup(email);
    }),
  );
  await deleteChunked(OWNER_LEDGER_KEY);
  await AsyncStorage.removeItem(DATA_KEY);
  // The journal, favourites and other family notes go too; the next iCloud round removes them from iCloud.
  await AsyncStorage.multiRemove(SYNCED_KEYS.map((entry) => entry.storageKey)).catch(() => undefined);
  requestSync();
}
