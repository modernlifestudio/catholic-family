import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Crypto from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';
import type { FamilyData } from '../logic/family';
import { passwordMaterial } from '../logic/family';

const DATA_KEY = 'catholic-family-data-v1';

type StoreShape = {
  sessionEmail: string | null;
  accounts: Record<string, FamilyData>;
};

const emptyStore = (): StoreShape => ({ sessionEmail: null, accounts: {} });

async function secureAvailable(): Promise<boolean> {
  try {
    return await SecureStore.isAvailableAsync();
  } catch {
    return false;
  }
}

function secretKey(email: string): string {
  return `cf-auth-${email.trim().toLowerCase()}`;
}

export async function hashPassword(email: string, password: string): Promise<string> {
  return Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, passwordMaterial(email, password));
}

export async function setPasswordHash(email: string, hash: string): Promise<void> {
  const key = secretKey(email);
  if (await secureAvailable()) {
    await SecureStore.setItemAsync(key, hash);
    await AsyncStorage.removeItem(key);
    return;
  }
  await AsyncStorage.setItem(key, hash);
}

export async function getPasswordHash(email: string): Promise<string | null> {
  const key = secretKey(email);
  if (await secureAvailable()) {
    const secure = await SecureStore.getItemAsync(key);
    if (secure) return secure;
  }
  return AsyncStorage.getItem(key);
}

export async function clearPasswordHash(email: string): Promise<void> {
  const key = secretKey(email);
  if (await secureAvailable()) {
    await SecureStore.deleteItemAsync(key);
  }
  await AsyncStorage.removeItem(key);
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
  await AsyncStorage.setItem(DATA_KEY, JSON.stringify(store));
}

export async function deleteEverything(): Promise<void> {
  const store = await loadStore();
  await Promise.all(Object.keys(store.accounts).map((email) => clearPasswordHash(email)));
  await AsyncStorage.removeItem(DATA_KEY);
}
