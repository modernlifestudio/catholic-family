import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { AgeBand } from '../content/types';
import {
  activeAgeBand,
  activeChild,
  ALL_CHILDREN,
  cleanDisplayName,
  createFamily,
  isFavourite,
  premiumActive,
  grantPack,
  restoreEntitlement,
  setChildNote,
  setProgress,
  startTrial,
  subscribePlan,
  toggleFavourite,
  toggleTask,
  type Appearance,
  type ContentAccess,
  type FamilyData,
  type HouseholdRole,
  type LectionaryYear,
  type Favourite,
  type PlanTask,
  type ReminderPref,
  type SubscriptionState,
} from '../logic/family';
import { normalizeLang } from '../i18n/lang';
import { clearPasswordHash, deleteEverything, getPasswordHash, hashPassword, loadStore, saveStore, setPasswordHash } from './storage';

type SignUpInput = {
  parentName: string;
  email: string;
  password: string;
  country: string;
  language: string;
  goals: string[];
  reminder: ReminderPref;
  sessionLengthMin: number;
  children: { displayName: string; ageBand: AgeBand }[];
};

type FamilyContextValue = {
  ready: boolean;
  email: string | null;
  family: FamilyData | null;
  isPremium: boolean;
  ageBand: AgeBand;
  childId: string;
  signUp: (input: SignUpInput) => Promise<string | null>;
  signIn: (email: string, password: string) => Promise<string | null>;
  signOut: () => Promise<void>;
  updateFamily: (recipe: (family: FamilyData) => FamilyData) => void;
  setActiveChild: (id: string) => void;
  addChild: (displayName: string, ageBand: AgeBand) => string | null;
  updateChild: (id: string, displayName: string, ageBand: AgeBand) => void;
  removeChild: (id: string) => void;
  toggleSaved: (favourite: Favourite) => void;
  saved: (favourite: Favourite) => boolean;
  markProgress: (kind: string, id: string, status: 'in_progress' | 'completed') => void;
  markTask: (date: string, task: PlanTask) => void;
  setPreviewDate: (date: string | null) => void;
  setLectionaryYear: (year: LectionaryYear) => void;
  setSubscription: (subscription: SubscriptionState) => void;
  setContentAccess: (access: ContentAccess) => void;
  setSessionLength: (minutes: number) => void;
  setReminder: (reminder: ReminderPref, enabled: boolean) => void;
  setAppearance: (appearance: Appearance) => void;
  setLanguage: (language: string) => void;
  setChildNote: (childId: string, note: string) => void;
  addHouseholdMember: (displayName: string, role: HouseholdRole) => string | null;
  removeHouseholdMember: (id: string) => void;
  beginTrial: () => void;
  purchasePlan: (plan: 'annual' | 'monthly') => void;
  purchasePack: (packId: string) => void;
  restorePurchases: () => boolean;
  exportPayload: () => string;
  deleteAccount: () => Promise<void>;
};

const FamilyContext = createContext<FamilyContextValue | null>(null);

export function FamilyProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [email, setEmail] = useState<string | null>(null);
  const [accounts, setAccounts] = useState<Record<string, FamilyData>>({});

  useEffect(() => {
    let cancelled = false;
    loadStore()
      .then((store) => {
        if (cancelled) return;
        setAccounts(store.accounts);
        setEmail(store.sessionEmail);
      })
      .finally(() => {
        if (!cancelled) setReady(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const persist = useCallback((nextEmail: string | null, nextAccounts: Record<string, FamilyData>) => {
    setEmail(nextEmail);
    setAccounts(nextAccounts);
    void saveStore({ sessionEmail: nextEmail, accounts: nextAccounts });
  }, []);

  const family = email ? accounts[email] ?? null : null;

  const updateFamily = useCallback(
    (recipe: (current: FamilyData) => FamilyData) => {
      if (!email) return;
      setAccounts((current) => {
        const existing = current[email];
        if (!existing) return current;
        const next = { ...current, [email]: recipe(existing) };
        void saveStore({ sessionEmail: email, accounts: next });
        return next;
      });
    },
    [email],
  );

  const value = useMemo<FamilyContextValue>(() => {
    const ageBand = family ? activeAgeBand(family) : '5-7';
    const childId = family?.activeChildId ?? ALL_CHILDREN;
    return {
      ready,
      email,
      family,
      isPremium: family ? premiumActive(family) : false,
      ageBand,
      childId,
      signUp: async (input) => {
        const normalised = input.email.trim().toLowerCase();
        if (accounts[normalised]) return 'An account with that email is already on this device. Sign in instead.';
        const names = input.children.map((childProfile) => cleanDisplayName(childProfile.displayName)).filter(Boolean);
        if (!names.length) return 'Add at least one child. A display name is enough.';
        try {
          const nextFamily = createFamily({ ...input, email: normalised });
          const hash = await hashPassword(normalised, input.password);
          await setPasswordHash(normalised, hash);
          const nextAccounts = { ...accounts, [normalised]: nextFamily };
          await saveStore({ sessionEmail: normalised, accounts: nextAccounts });
          setEmail(normalised);
          setAccounts(nextAccounts);
          return null;
        } catch (error) {
          const detail = error instanceof Error ? error.message : '';
          if (/timed out/i.test(detail)) return 'Saving took too long. Try again in a moment.';
          return 'Could not save this household on this phone. Try again.';
        }
      },
      signIn: async (rawEmail, password) => {
        const normalised = rawEmail.trim().toLowerCase();
        const existing = accounts[normalised];
        if (!existing) return 'No family account with that email is stored on this device.';
        const hash = await hashPassword(normalised, password);
        const stored = await getPasswordHash(normalised);
        if (!stored || stored !== hash) return 'That password does not match the account on this device.';
        persist(normalised, accounts);
        return null;
      },
      signOut: async () => {
        persist(null, accounts);
      },
      updateFamily,
      setActiveChild: (id) => updateFamily((current) => ({ ...current, activeChildId: id })),
      addChild: (displayName, band) => {
        const name = cleanDisplayName(displayName);
        if (!name || !family) return 'Enter a display name.';
        updateFamily((current) => ({
          ...current,
          children: [...current.children, { id: `child_${Math.random().toString(36).slice(2, 10)}`, displayName: name, ageBand: band }],
        }));
        return null;
      },
      updateChild: (id, displayName, band) => {
        updateFamily((current) => ({
          ...current,
          children: current.children.map((childProfile) =>
            childProfile.id === id
              ? { ...childProfile, displayName: displayName.replace(/\s+/g, ' ').slice(0, 24), ageBand: band }
              : childProfile,
          ),
        }));
      },
      removeChild: (id) => {
        updateFamily((current) => {
          if (current.children.length < 2) return current;
          const children = current.children.filter((childProfile) => childProfile.id !== id);
          return {
            ...current,
            children,
            activeChildId: current.activeChildId === id ? children[0].id : current.activeChildId,
          };
        });
      },
      toggleSaved: (favourite) => updateFamily((current) => toggleFavourite(current, favourite)),
      saved: (favourite) => (family ? isFavourite(family, favourite) : false),
      markProgress: (kind, id, status) => {
        updateFamily((current) => setProgress(current, childId, kind, id, status, new Date().toISOString()));
      },
      markTask: (date, task) => updateFamily((current) => toggleTask(current, childId, date, task)),
      setPreviewDate: (date) => updateFamily((current) => ({ ...current, previewDate: date })),
      setLectionaryYear: (lectionaryYear) => updateFamily((current) => ({ ...current, lectionaryYear })),
      setSubscription: (subscription) => updateFamily((current) => ({ ...current, subscription })),
      setContentAccess: (contentAccess) => updateFamily((current) => ({ ...current, contentAccess })),
      setSessionLength: (sessionLengthMin) => updateFamily((current) => ({ ...current, sessionLengthMin })),
      setReminder: (reminder, notificationsEnabled) =>
        updateFamily((current) => ({ ...current, reminder, notificationsEnabled })),
      setAppearance: (appearance) => updateFamily((current) => ({ ...current, appearance })),
      setLanguage: (language) => updateFamily((current) => ({ ...current, language: normalizeLang(language) })),
      setChildNote: (childId, note) => updateFamily((current) => setChildNote(current, childId, note)),
      addHouseholdMember: (displayName, role) => {
        const name = cleanDisplayName(displayName);
        if (!name || !family) return 'Enter a display name.';
        updateFamily((current) => ({
          ...current,
          household: [...(current.household ?? []), { id: `house_${Math.random().toString(36).slice(2, 10)}`, displayName: name, role }],
        }));
        return null;
      },
      removeHouseholdMember: (id) =>
        updateFamily((current) => ({ ...current, household: (current.household ?? []).filter((member) => member.id !== id) })),
      beginTrial: () => updateFamily((current) => startTrial(current)),
      purchasePlan: (plan) => updateFamily((current) => subscribePlan(current, plan)),
      purchasePack: (packId) => updateFamily((current) => grantPack(current, packId)),
      restorePurchases: () => {
        if (!family) return false;
        const result = restoreEntitlement(family);
        updateFamily(() => result.family);
        return result.restored;
      },
      exportPayload: () =>
        JSON.stringify(
          {
            exportedAt: new Date().toISOString(),
            note: 'Local export from Catholic Family. No password is included. This demo has no server copy.',
            email,
            family,
          },
          null,
          2,
        ),
      deleteAccount: async () => {
        if (!email) return;
        await clearPasswordHash(email);
        const next = { ...accounts };
        delete next[email];
        if (Object.keys(next).length === 0) {
          await deleteEverything();
          setAccounts({});
          setEmail(null);
          return;
        }
        persist(null, next);
      },
    };
  }, [accounts, email, family, persist, ready, updateFamily]);

  return <FamilyContext.Provider value={value}>{children}</FamilyContext.Provider>;
}

export function useFamily(): FamilyContextValue {
  const value = useContext(FamilyContext);
  if (!value) throw new Error('useFamily must be used within FamilyProvider');
  return value;
}

export function useOptionalChildName(): string {
  const { family } = useFamily();
  if (!family) return 'your family';
  if (family.activeChildId === ALL_CHILDREN) return 'everyone';
  return activeChild(family)?.displayName ?? 'your child';
}
