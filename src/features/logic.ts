import type { AgeBand } from '../content/types';
import { addDays, daysBetween } from '../logic/dates';
import { ADVENT_CARDS, ADVENT_DOS, LENT_CARDS, LENT_DOS, MILESTONES, type GiftKind, type Milestone, type ZeroPrepCard } from './content';

/* ---------------- Parental controls (App Review guideline 2.3.6) ---------------- */

export type ParentControls = {
  /** Hash of the optional 4-digit parent PIN. When absent, a grown-up maths question is used. */
  pinHash?: string;
  /** Ask for the parent check when the app opens. Off by default. */
  lockOnOpen?: boolean;
};

export type GateChallenge = { question: string; answer: number };

/** A grown-up maths question a young child cannot guess: two-digit times one-digit. */
export function mathChallenge(random: () => number = Math.random): GateChallenge {
  const a = 12 + Math.floor(random() * 37); // 12–48
  const b = 3 + Math.floor(random() * 7); // 3–9
  return { question: a + ' × ' + b, answer: a * b };
}

export function checkChallenge(challenge: GateChallenge, typed: string): boolean {
  const value = Number(typed.trim());
  return Number.isInteger(value) && value === challenge.answer;
}

export function validPin(pin: string): boolean {
  return /^\d{4}$/.test(pin) && !/^(\d)\1{3}$/.test(pin) && !['1234', '4321', '0123', '9876'].includes(pin);
}

export function pinMaterial(email: string, pin: string): string {
  return 'parent-pin:' + email.trim().toLowerCase() + ':' + pin;
}

/** After this many wrong answers the gate waits before trying again. */
export const GATE_MAX_TRIES = 5;
export const GATE_COOLDOWN_MS = 60_000;
/** One successful check covers protected actions for this long. */
export const GATE_SESSION_MS = 5 * 60_000;

export function gateStillOpen(unlockedAt: number | null, now: number): boolean {
  return unlockedAt != null && now - unlockedAt < GATE_SESSION_MS;
}

/* ---------------- Password strength (TC_IOS_CF_SEC_001) ---------------- */

const COMMON = new Set(['12345678', '123456789', '1234567890', '87654321', '11111111', '00000000', 'password', 'password1', 'qwertyui', 'qwerty123', 'iloveyou', 'abc12345', 'abcd1234', 'letmein1', 'welcome1', 'football', 'baseball', 'sunshine', 'princess', 'catholic', 'jesus123', 'jesuschrist', 'passw0rd', 'trustno1', '12341234', '11223344', 'aaaaaaaa', 'qwertyuiop', 'asdfghjk', 'zaq12wsx']);

export function passwordProblem(password: string): string | null {
  if (password.length < 8) return 'Choose a password of at least 8 characters.';
  const lower = password.toLowerCase();
  if (COMMON.has(lower)) return 'That password is too common. Choose something harder to guess.';
  if (/^(.)\1+$/.test(password)) return 'That password repeats one character. Choose something harder to guess.';
  if (/^\d+$/.test(password)) return 'Use letters as well as numbers.';
  if (isSequence(lower)) return 'That password is a simple sequence. Choose something harder to guess.';
  return null;
}

function isSequence(text: string): boolean {
  let up = true;
  let down = true;
  for (let i = 1; i < text.length; i += 1) {
    const d = text.charCodeAt(i) - text.charCodeAt(i - 1);
    if (d !== 1) up = false;
    if (d !== -1) down = false;
  }
  return up || down;
}

/* ---------------- Referral attribution (Apple guideline 3.1.1 safe) ---------------- */

export type Referral = {
  /** Code of the family that invited this one, captured from a link or typed in. */
  invitedBy?: string;
  capturedAt?: string;
  source?: 'link' | 'typed';
};

const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

/** Stable, non-reversible invite code for an account. It never contains the email. */
export function inviteCode(seed: string): string {
  let h1 = 0x811c9dc5;
  let h2 = 0x01000193;
  const text = 'cf-invite:' + seed.trim().toLowerCase();
  for (let i = 0; i < text.length; i += 1) {
    h1 = Math.imul(h1 ^ text.charCodeAt(i), 16777619) >>> 0;
    h2 = Math.imul(h2 + text.charCodeAt(i), 2246822519) >>> 0;
  }
  let out = '';
  let n = h1 ^ (h2 << 7);
  for (let i = 0; i < 6; i += 1) {
    out += ALPHABET[(n >>> 0) % ALPHABET.length];
    n = Math.floor((n >>> 0) / ALPHABET.length) ^ (i === 2 ? h2 : 0);
  }
  return 'CF-' + out;
}

export function normaliseCode(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const text = raw.trim().toUpperCase().replace(/\s+/g, '');
  const body = text.startsWith('CF-') ? text.slice(3) : text;
  if (!/^[A-HJ-NP-Z2-9]{6}$/.test(body)) return null;
  return 'CF-' + body;
}

/** Reads a referral code from catholicfamily://invite/CODE or any link with ?ref=CODE. */
export function referralFromUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  const query = /[?&]ref=([^&#]+)/i.exec(url);
  if (query) return normaliseCode(decodeURIComponent(query[1]));
  const path = /invite\/([A-Za-z0-9-]+)/i.exec(url);
  if (path) return normaliseCode(path[1]);
  return null;
}

/** First touch wins. A family cannot refer itself, and a code older than 30 days before sign-up is dropped. */
export function attachReferral(current: Referral | undefined, code: string | null, ownCode: string, at: string, source: 'link' | 'typed'): Referral | undefined {
  if (!code || code === ownCode) return current;
  if (current?.invitedBy) return current;
  return { invitedBy: code, capturedAt: at, source };
}

export function pendingStillValid(capturedAt: string, today: string): boolean {
  return daysBetween(capturedAt.slice(0, 10), today) <= 30;
}

export const APP_STORE_URL = 'https://apps.apple.com/app/id6827214727';

export function inviteMessage(code: string): string {
  return 'We use Catholic Family for a short daily prayer and faith plan at home. Our invite code is ' + code + '. ' + APP_STORE_URL + '\nIf you have the app: catholicfamily://invite/' + code;
}

/* ---------------- Liturgical dates ---------------- */

/** Gregorian Easter Sunday (anonymous algorithm). */
export function easterSunday(year: number): string {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return year + '-' + String(month).padStart(2, '0') + '-' + String(day).padStart(2, '0');
}

export function ashWednesday(year: number): string {
  return addDays(easterSunday(year), -46);
}

/** First Sunday of Advent: the Sunday from 27 November to 3 December. */
export function adventStart(year: number): string {
  const christmas = new Date(Date.UTC(year, 11, 25));
  const back = christmas.getUTCDay() === 0 ? 7 : christmas.getUTCDay();
  return addDays(year + '-12-25', -(back + 21));
}

export type ZeroPrepDay = { season: 'advent' | 'lent'; index: number; total: number; card: ZeroPrepCard; todo: string };

export function zeroPrepFor(date: string): ZeroPrepDay | null {
  const year = Number(date.slice(0, 4));
  const advent = adventStart(year);
  if (date >= advent && date <= year + '-12-24') {
    const index = Math.min(daysBetween(advent, date), ADVENT_CARDS.length - 1);
    // The fourth week is often short: the last cards always land on 21–24 December.
    const fromEnd = daysBetween(date, year + '-12-24');
    const pick = fromEnd < 4 ? ADVENT_CARDS.length - 1 - fromEnd : Math.min(index, ADVENT_CARDS.length - 5);
    return { season: 'advent', index: pick, total: ADVENT_CARDS.length, card: ADVENT_CARDS[pick], todo: ADVENT_DOS[pick % ADVENT_DOS.length] };
  }
  const ash = ashWednesday(year);
  const holySaturday = addDays(easterSunday(year), -1);
  if (date >= ash && date <= holySaturday) {
    const index = Math.min(daysBetween(ash, date), LENT_CARDS.length - 1);
    const todo = new Date(date + 'T12:00:00Z').getUTCDay() === 5 ? LENT_DOS[4] : LENT_DOS[index % LENT_DOS.length];
    return { season: 'lent', index, total: LENT_CARDS.length, card: LENT_CARDS[index], todo };
  }
  return null;
}

/**
 * The first 3 days of each season are free, and (Build 22) today's card is always free.
 * The rest comes with the one subscription (legacy pack owners keep theirs).
 */
export const ZERO_PREP_FREE_DAYS = 3;
export function zeroPrepLocked(day: ZeroPrepDay, isPremium: boolean, ownedPacks: string[], isToday = false): boolean {
  if (isPremium || isToday || day.index < ZERO_PREP_FREE_DAYS) return false;
  const pack = day.season === 'advent' ? ['pack_advent_2026', 'pack_advent'] : ['pack_lent'];
  return !ownedPacks.some((id) => pack.includes(id));
}

/* ---------------- Sacramental milestones ---------------- */

export function milestonesFor(band: AgeBand): Milestone[] {
  if (band === '5-7' || band === '8-11') return MILESTONES.filter((item) => item.id !== 'confirmation');
  if (band === '12-14' || band === '15-18') return MILESTONES.filter((item) => item.id === 'confirmation');
  return [];
}

/* ---------------- Widow’s mite generosity tracker ---------------- */

export type GiftLog = Record<string, Record<string, GiftKind[]>>; // childId -> date -> kinds

export function toggleGift(log: GiftLog, childId: string, date: string, kind: GiftKind): GiftLog {
  const child = { ...(log[childId] ?? {}) };
  const day = new Set(child[date] ?? []);
  if (day.has(kind)) day.delete(kind);
  else day.add(kind);
  if (day.size) child[date] = [...day];
  else delete child[date];
  return { ...log, [childId]: child };
}

export function giftsBetween(log: GiftLog, childId: string, from: string, to: string): number {
  return Object.entries(log[childId] ?? {})
    .filter(([date]) => date >= from && date <= to)
    .reduce((sum, [, kinds]) => sum + kinds.length, 0);
}

/** Positive words only. No ranking, no comparing children. */
export function giftEncouragement(count: number): string {
  if (count === 0) return 'Every small gift counts. The widow gave two small coins and Jesus noticed.';
  if (count < 5) return 'Small gifts are adding up. Jesus sees what is done in secret.';
  if (count < 15) return 'Look how these hidden gifts are filling the jar.';
  return 'A whole season of quiet love. Thank God together for it.';
}

/* ---------------- Answered prayer time capsule ---------------- */

export type Intention = { id: string; text: string; forWhom: string; addedOn: string; answeredOn?: string; answerNote?: string };

export function addIntention(list: Intention[], text: string, forWhom: string, today: string, id: string): Intention[] {
  const clean = text.replace(/\s+/g, ' ').trim().slice(0, 240);
  if (!clean) return list;
  return [{ id, text: clean, forWhom: forWhom.trim().slice(0, 40), addedOn: today }, ...list];
}

export function markAnswered(list: Intention[], id: string, today: string, note: string): Intention[] {
  return list.map((item) => (item.id === id ? { ...item, answeredOn: today, answerNote: note.trim().slice(0, 240) } : item));
}

export function reopenIntention(list: Intention[], id: string): Intention[] {
  return list.map((item) => (item.id === id ? { id: item.id, text: item.text, forWhom: item.forWhom, addedOn: item.addedOn } : item));
}

export type GraceRecap = { year: number; prayed: number; answered: number; months: { month: number; items: Intention[] }[] };

export function yearOfGrace(list: Intention[], year: number): GraceRecap {
  const inYear = list.filter((item) => item.addedOn.startsWith(String(year)) || item.answeredOn?.startsWith(String(year)));
  const answered = inYear.filter((item) => item.answeredOn?.startsWith(String(year)));
  const months = Array.from({ length: 12 }, (_, i) => ({
    month: i + 1,
    items: answered.filter((item) => Number(item.answeredOn!.slice(5, 7)) === i + 1),
  })).filter((m) => m.items.length);
  return { year, prayed: inYear.length, answered: answered.length, months };
}
