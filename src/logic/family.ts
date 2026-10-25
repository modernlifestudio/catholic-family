import type { AgeBand } from '../content/types';
import { youngestBand } from './age';

export const ALL_CHILDREN = 'all';

export type ReminderPref = 'none' | 'morning' | 'evening' | 'both';
export type ContentAccess = 'age-matched' | 'all-ages';
export type LectionaryYear = 'auto' | 'A' | 'B' | 'C';
export type SubscriptionStatus = 'free' | 'active' | 'grace' | 'billing_error' | 'expired';
export type PlanTask = 'prayer' | 'learning' | 'virtue' | 'discussion';

export type ChildProfile = {
  id: string;
  displayName: string;
  ageBand: AgeBand;
};

export type Favourite = {
  kind: string;
  id: string;
};

export type ProgressEntry = {
  status: 'in_progress' | 'completed';
  updatedAt: string;
  childId: string;
};

export type SubscriptionState = {
  plan: 'free' | 'annual' | 'monthly';
  status: SubscriptionStatus;
  renewsOrExpiresOn: string | null;
};

export type Routines = {
  morning: string[];
  mealtime: string[];
  bedtime: string[];
};

export type FamilyData = {
  parentName: string;
  email: string;
  country: string;
  language: string;
  goals: string[];
  reminder: ReminderPref;
  sessionLengthMin: number;
  contentAccess: ContentAccess;
  notificationsEnabled: boolean;
  children: ChildProfile[];
  activeChildId: string;
  subscription: SubscriptionState;
  favourites: Favourite[];
  progress: Record<string, ProgressEntry>;
  tasks: Record<string, PlanTask[]>;
  routines: Routines;
  previewDate: string | null;
  lectionaryYear?: LectionaryYear;
  onboarded: boolean;
};

export function premiumActive(family: FamilyData): boolean {
  return family.subscription.status === 'active' || family.subscription.status === 'grace';
}

export function progressKey(childId: string, kind: string, id: string): string {
  return `${childId}:${kind}:${id}`;
}

export function taskKey(childId: string, date: string): string {
  return `${childId}:${date}`;
}

export function newId(prefix: string): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}`;
}

export function cleanDisplayName(value: string): string {
  return value.replace(/\s+/g, ' ').trim().slice(0, 24);
}

export function defaultRoutines(age: AgeBand): Routines {
  const young = age === '2-4' || age === '5-7';
  return {
    morning: young ? ['sign-of-cross', 'our-father'] : ['sign-of-cross', 'morning-offering'],
    mealtime: ['grace-before-meals'],
    bedtime: ['guardian-angel', 'hail-mary'],
  };
}

export function createFamily(input: {
  parentName: string;
  email: string;
  country: string;
  language: string;
  goals: string[];
  reminder: ReminderPref;
  sessionLengthMin: number;
  children: { displayName: string; ageBand: AgeBand }[];
}): FamilyData {
  const children = input.children.map((child) => ({
    id: newId('child'),
    displayName: cleanDisplayName(child.displayName),
    ageBand: child.ageBand,
  }));
  return {
    parentName: cleanDisplayName(input.parentName) || 'Parent',
    email: input.email.trim().toLowerCase(),
    country: input.country,
    language: input.language,
    goals: input.goals,
    reminder: input.reminder,
    sessionLengthMin: input.sessionLengthMin,
    contentAccess: 'age-matched',
    notificationsEnabled: input.reminder !== 'none',
    children,
    activeChildId: children[0]?.id ?? ALL_CHILDREN,
    subscription: { plan: 'free', status: 'free', renewsOrExpiresOn: null },
    favourites: [],
    progress: {},
    tasks: {},
    routines: defaultRoutines(children[0]?.ageBand ?? '5-7'),
    previewDate: null,
    lectionaryYear: 'auto',
    onboarded: true,
  };
}

export function familyYear(family: FamilyData): LectionaryYear {
  return family.lectionaryYear ?? 'auto';
}

export function activeAgeBand(family: FamilyData): AgeBand {
  if (family.activeChildId === ALL_CHILDREN) {
    return youngestBand(family.children.map((child) => child.ageBand));
  }
  return family.children.find((child) => child.id === family.activeChildId)?.ageBand ?? youngestBand(family.children.map((c) => c.ageBand));
}

export function activeChild(family: FamilyData): ChildProfile | null {
  if (family.activeChildId === ALL_CHILDREN) return null;
  return family.children.find((child) => child.id === family.activeChildId) ?? family.children[0] ?? null;
}

export function toggleFavourite(family: FamilyData, favourite: Favourite): FamilyData {
  const exists = family.favourites.some((item) => item.kind === favourite.kind && item.id === favourite.id);
  return {
    ...family,
    favourites: exists
      ? family.favourites.filter((item) => !(item.kind === favourite.kind && item.id === favourite.id))
      : [...family.favourites, favourite],
  };
}

export function isFavourite(family: FamilyData, favourite: Favourite): boolean {
  return family.favourites.some((item) => item.kind === favourite.kind && item.id === favourite.id);
}

export function setProgress(
  family: FamilyData,
  childId: string,
  kind: string,
  id: string,
  status: ProgressEntry['status'],
  updatedAt: string,
): FamilyData {
  const key = progressKey(childId, kind, id);
  return {
    ...family,
    progress: {
      ...family.progress,
      [key]: { status, updatedAt, childId },
    },
  };
}

export function toggleTask(family: FamilyData, childId: string, date: string, task: PlanTask): FamilyData {
  const key = taskKey(childId, date);
  const current = family.tasks[key] ?? [];
  const next = current.includes(task) ? current.filter((item) => item !== task) : [...current, task];
  return { ...family, tasks: { ...family.tasks, [key]: next } };
}

export function tasksFor(family: FamilyData, childId: string, date: string): PlanTask[] {
  return family.tasks[taskKey(childId, date)] ?? [];
}

export function completionRatio(family: FamilyData, childId: string, date: string): number {
  return tasksFor(family, childId, date).length / 4;
}

export const LOCAL_AUTH_SALT = 'catholic-family-local-v1';

export function passwordMaterial(email: string, password: string): string {
  return `${email.trim().toLowerCase()}:${password}:${LOCAL_AUTH_SALT}`;
}

export function validateEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function validatePassword(password: string): boolean {
  return password.length >= 8;
}
