/** SecureStore keys may only use letters, digits, ".", "-", and "_". */
const SAFE_KEY = /^[A-Za-z0-9._-]+$/;

export function isSecureStoreKey(key: string): boolean {
  return key.length > 0 && SAFE_KEY.test(key);
}

/** Stable key for an email. Hex keeps "@" and every other character out of the key. */
export function passwordStorageKey(email: string): string {
  const normalised = email.trim().toLowerCase();
  const hex = Array.from(normalised, (char) => char.charCodeAt(0).toString(16).padStart(2, '0')).join('');
  const key = `cf${hex}`;
  if (!isSecureStoreKey(key)) throw new Error('Password storage key is invalid.');
  return key;
}

/** Key used before emails were encoded. Invalid for SecureStore when the address contains "@". */
export function legacyPasswordStorageKey(email: string): string {
  return `cf-auth-${email.trim().toLowerCase()}`;
}

/** Keychain key for the household copy that survives a reinstall. */
export function accountBackupKey(email: string): string {
  const key = `cfb${passwordStorageKey(email).slice(2)}`;
  if (!isSecureStoreKey(key)) throw new Error('Account backup key is invalid.');
  return key;
}

/** Keychain key for which family account owns each App Store transaction. */
export const OWNER_LEDGER_KEY = 'cf_owner_ledger';
