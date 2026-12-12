import type { AgeBand } from '../content/types';
import { cleanDisplayName, createFamily, validateEmail, type FamilyData } from './family';

/** The session key for a family that has not added an email. Everything stays on this device. */
export const LOCAL_PROFILE_KEY = 'local-family';

export function isLocalProfile(key: string | null | undefined): boolean {
  return key === LOCAL_PROFILE_KEY;
}

export type LocalStart = {
  parentName?: string;
  country?: string;
  language?: string;
  goals?: string[];
  sessionLengthMin?: number;
  children?: { displayName: string; ageBand: AgeBand }[];
};

/** A ready-to-use family profile: no email or password needed to begin. */
export function defaultLocalFamily(input: LocalStart = {}): FamilyData {
  const named = (input.children ?? []).filter((child) => cleanDisplayName(child.displayName));
  return createFamily({
    parentName: cleanDisplayName(input.parentName ?? '') || 'Parent',
    email: '',
    country: input.country ?? 'United Kingdom',
    language: input.language ?? 'en',
    goals: input.goals && input.goals.length ? input.goals : ['prayer'],
    reminder: 'none',
    sessionLengthMin: input.sessionLengthMin ?? 10,
    children: named.length ? named : [{ displayName: 'Our child', ageBand: '5-7' }],
  });
}

/** Moves the local profile under an email (optional, from Settings). Returns null when the email is taken. */
export function linkLocalProfile(
  accounts: Record<string, FamilyData>,
  email: string,
  parentName: string,
): { key: string; accounts: Record<string, FamilyData> } | null {
  const local = accounts[LOCAL_PROFILE_KEY];
  const key = email.trim().toLowerCase();
  if (!local || !validateEmail(key) || accounts[key]) return null;
  const next = { ...accounts, [key]: { ...local, email: key, parentName: cleanDisplayName(parentName) || local.parentName } };
  delete next[LOCAL_PROFILE_KEY];
  return { key, accounts: next };
}

/** What the header shows for the family: the email if one was added, otherwise a calm local label. */
export function profileLabel(key: string | null | undefined): string {
  if (!key) return '';
  return isLocalProfile(key) ? 'Saved on this device' : key;
}
