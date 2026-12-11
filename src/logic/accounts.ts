import type { AgeBand } from '../content/types';
import { AGE_BANDS } from '../content/types';
import { createFamily, type FamilyData } from './family';

/**
 * Device accounts survive an app reinstall through the iOS keychain (SecureStore).
 * AsyncStorage is wiped on delete, the keychain is not, so a compact copy of each
 * household is kept there. Purchases are never copied: they are re-read from
 * StoreKit and checked against the account that owns them.
 */

/** Keep each keychain item small. Older iOS releases reject large SecureStore values. */
export const BACKUP_CHUNK_SIZE = 1800;
export const BACKUP_MAX_CHUNKS = 48;

export function chunkString(value: string, size = BACKUP_CHUNK_SIZE): string[] {
  if (size < 1) throw new Error('Chunk size must be positive.');
  const parts: string[] = [];
  for (let index = 0; index < value.length; index += size) parts.push(value.slice(index, index + size));
  return parts.length ? parts : [''];
}

/** Strip anything that must not travel with the account copy, and trim history if the copy is too large. */
export function backupPayload(family: FamilyData): string {
  const base: FamilyData = {
    ...family,
    subscription: { plan: 'free', status: 'free', renewsOrExpiresOn: null },
    ownedPacks: [],
    previewDate: null,
  };
  const full = JSON.stringify({ v: 1, family: base });
  if (full.length <= BACKUP_CHUNK_SIZE * BACKUP_MAX_CHUNKS) return full;
  // Very large histories: keep the household and preferences, drop day-by-day history.
  return JSON.stringify({ v: 1, family: { ...base, progress: {}, tasks: {} } });
}

function isAgeBand(value: unknown): value is AgeBand {
  return typeof value === 'string' && (AGE_BANDS as readonly string[]).includes(value);
}

/** Read a keychain copy back. Returns null for anything malformed or for another email. */
export function familyFromBackup(raw: string | null, email: string): FamilyData | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as { v?: number; family?: FamilyData };
    const family = parsed?.family;
    if (!family || typeof family !== 'object') return null;
    const normalised = email.trim().toLowerCase();
    if ((family.email ?? '').trim().toLowerCase() !== normalised) return null;
    if (!Array.isArray(family.children) || family.children.length === 0) return null;
    if (!family.children.every((child) => child && typeof child.id === 'string' && isAgeBand(child.ageBand))) return null;
    return {
      ...family,
      email: normalised,
      // Entitlements always come from StoreKit, never from a copy.
      subscription: { plan: 'free', status: 'free', renewsOrExpiresOn: null },
      ownedPacks: [],
      favourites: Array.isArray(family.favourites) ? family.favourites : [],
      progress: family.progress && typeof family.progress === 'object' ? family.progress : {},
      tasks: family.tasks && typeof family.tasks === 'object' ? family.tasks : {},
      previewDate: null,
      onboarded: true,
    };
  } catch {
    return null;
  }
}

/**
 * Accounts made by build 7 or 8 have a keychain password but no household copy.
 * After the password is checked, rebuild a minimal household the parent can edit in Settings.
 */
export function minimalFamilyFor(email: string): FamilyData {
  const normalised = email.trim().toLowerCase();
  const local = normalised.split('@')[0]?.replace(/[._-]+/g, ' ').replace(/\d+/g, ' ').trim() ?? '';
  const parentName = local ? local.replace(/\b\w/g, (char) => char.toUpperCase()) : 'Parent';
  return createFamily({
    parentName,
    email: normalised,
    country: 'United Kingdom',
    language: 'en',
    goals: ['prayer'],
    reminder: 'evening',
    sessionLengthMin: 10,
    children: [{ displayName: 'Your child', ageBand: '5-7' }],
  });
}

/** Turn 32+ hex characters into an RFC 4122 shaped UUID (version 5 style, variant 10xx). */
export function uuidFromHex(hex: string): string {
  const clean = hex.replace(/[^0-9a-f]/gi, '').toLowerCase();
  if (clean.length < 32) throw new Error('Need at least 32 hex characters.');
  const chars = clean.slice(0, 32).split('');
  chars[12] = '5';
  chars[16] = ((parseInt(chars[16], 16) & 0x3) | 0x8).toString(16);
  const s = chars.join('');
  return `${s.slice(0, 8)}-${s.slice(8, 12)}-${s.slice(12, 16)}-${s.slice(16, 20)}-${s.slice(20, 32)}`;
}

export function accountTokenMaterial(email: string): string {
  return `catholic-family-account:${email.trim().toLowerCase()}`;
}
