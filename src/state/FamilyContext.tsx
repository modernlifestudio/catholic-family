import { cancelTrialReminder, startTrialReminder, currentPreview, devicePreviewActive, loadPreview, subscribeConversion } from './conversionStore';
import type { PreviewRecord } from '../logic/conversion';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { anyReminderOn, type ReminderPrefs } from '../logic/reminders';
import { countFreeOpen, countLockedTap, markFirstWinShown, markNudgeShown } from '../logic/nudges';
import { canAddChild } from '../logic/premium';

export const ADD_CHILD_PREMIUM_MESSAGE = 'The free version includes one child. Premium adds every child in your family.';
import { Platform } from 'react-native';
import type { AgeBand } from '../content/types';
import {
  activeAgeBand,
  activeChild,
  ALL_CHILDREN,
  cleanDisplayName,
  createFamily,
  migrateBuild18,
  pickAgeBand,
  pickChild,
  isFavourite,
  premiumActive,
  progressKey,
  setChildNote,
  setProgress,
  toggleFavourite,
  toggleTask,
  type Appearance,
  type ContentAccess,
  type FamilyData,
  type HouseholdRole,
  type LectionaryYear,
  type Favourite,
  type PlanTask,
  type ProgressDetail,
  type ProgressEntry,
  type ReminderPref,
  type SubscriptionState,
} from '../logic/family';
import { normalizeLang } from '../i18n/lang';
import { localIso } from '../logic/dates';
import { addTaskOnce, recordDate } from '../logic/uxWave1';
import { minimalFamilyFor } from '../logic/accounts';
import { defaultLocalFamily, isLocalProfile, linkLocalProfile, LOCAL_PROFILE_KEY, type LocalStart } from '../logic/localProfile';
import { validateEmail, validatePassword } from '../logic/family';
import {
  applyNewPurchase,
  applyStorePurchases,
  FOREIGN_PURCHASE_MESSAGE,
  releaseOwnership,
  scopeGrantsToAccount,
  type OwnershipMode,
  type StoreGrant,
} from '../logic/entitlements';
import { ANNUAL_PRODUCT_ID, MONTHLY_PRODUCT_ID } from '../logic/products';
import { loadStoreGrants, requestStorePurchase, type PurchaseResult } from '../logic/storeKit';
import {
  accountToken,
  clearAccountBackup,
  clearPasswordHash,
  deleteEverything,
  deviceAccountExists,
  getPasswordHash,
  hashPassword,
  loadAccountBackup,
  loadOwnerLedger,
  loadStore,
  saveAccountBackup,
  saveOwnerLedger,
  saveStore,
  setPasswordHash,
} from './storage';
import { startICloudSync, syncICloudNow } from './icloudSync';
import { onRemoteApplied } from './syncSignal';
import { DATA_KEY } from '../logic/icloudSync';

export const ACCOUNT_EXISTS_MESSAGE = 'An account with that email is already on this iPhone. Sign in instead.';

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
  /** Premium from the App Store only (not the free device preview). */
  storePremium: boolean;
  /** The free device Premium preview record, for the Parents Space banner. */
  preview: PreviewRecord | null;
  ageBand: AgeBand;
  childId: string;
  signUp: (input: SignUpInput) => Promise<string | null>;
  /** Start straight away with a family profile saved on this device. No email or password. */
  startLocal: (input?: LocalStart) => Promise<void>;
  /** True while the family has not added an (optional) email. */
  isLocal: boolean;
  /** Optional, from Settings: add a name, email and password so the family can sign in after a reinstall. */
  linkAccount: (parentName: string, email: string, password: string) => Promise<string | null>;
  setParentName: (name: string) => void;
  signIn: (email: string, password: string) => Promise<string | null>;
  /** 'device' when this iPhone already holds an account for the email, including after a reinstall. */
  accountStatus: (email: string) => Promise<'none' | 'device'>;
  /** Forget a device account whose password is lost, so the email can be set up again. */
  forgetDeviceAccount: (email: string) => Promise<void>;
  signOut: () => Promise<void>;
  updateFamily: (recipe: (family: FamilyData) => FamilyData) => void;
  setActiveChild: (id: string) => void;
  /** Build 18: one tap on the age bar. */
  setAgeBand: (band: AgeBand) => void;
  addChild: (displayName: string, ageBand: AgeBand) => string | null;
  /** Build 19: opt-in reminders and the gentle Premium nudge. */
  setReminders: (prefs: ReminderPrefs) => void;
  recordLockedTap: () => void;
  nudgeSeen: (today: string) => void;
  /** Build 22: the one-off "lovely start" card has been shown. */
  firstWinSeen: () => void;
  /** Build 22: use up the one free try of an age-specific extra. */
  markTasted: (route: string) => void;
  updateChild: (id: string, displayName: string, ageBand: AgeBand) => void;
  removeChild: (id: string) => void;
  toggleSaved: (favourite: Favourite) => void;
  saved: (favourite: Favourite) => boolean;
  markProgress: (kind: string, id: string, status: 'in_progress' | 'completed', detail?: ProgressDetail) => void;
  progressFor: (kind: string, id: string) => ProgressEntry | null;
  markTask: (date: string, task: PlanTask) => void;
  /** Records a day task for the active child against the preview date or today. Never un-marks. */
  recordTask: (task: PlanTask) => void;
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
  purchasePlan: (plan: 'annual' | 'monthly') => Promise<PurchaseResult>;
  restorePurchases: () => Promise<PurchaseResult>;
  exportPayload: () => string;
  deleteAccount: () => Promise<void>;
};

const FamilyContext = createContext<FamilyContextValue | null>(null);

export function FamilyProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [conversionTick, setConversionTick] = useState(0);
  useEffect(() => {
    const off = subscribeConversion(() => setConversionTick((n) => n + 1));
    void loadPreview();
    return off;
  }, []);
  const [email, setEmail] = useState<string | null>(null);
  const [accounts, setAccounts] = useState<Record<string, FamilyData>>({});
  const accountsRef = useRef(accounts);
  useEffect(() => {
    accountsRef.current = accounts;
  }, [accounts]);

  useEffect(() => {
    let cancelled = false;
    const stopSync = startICloudSync();
    const load = async () => {
      let store = await loadStore();
      if (!store.sessionEmail && Platform.OS === 'ios') {
        // A new iPhone or iPad: give iCloud a moment to bring the family over before showing Welcome.
        const hadAccounts = Object.keys(store.accounts).length > 0;
        await Promise.race([syncICloudNow(), new Promise((resolve) => setTimeout(resolve, 2500))]);
        store = await loadStore();
        const keys = Object.keys(store.accounts);
        if (!hadAccounts && !store.sessionEmail && keys.length === 1 && isLocalProfile(keys[0])) {
          // The family started without an email on another device: open the same profile here.
          store = { ...store, sessionEmail: keys[0] };
          await saveStore(store).catch(() => undefined);
        }
      }
      return store;
    };
    load()
      .then((store) => {
        if (cancelled) return;
        const migrated = Object.fromEntries(Object.entries(store.accounts).map(([key, fam]) => [key, migrateBuild18(fam)]));
        setAccounts(migrated);
        setEmail(store.sessionEmail);
        if (Object.keys(migrated).some((key) => migrated[key] !== store.accounts[key])) void saveStore({ ...store, accounts: migrated }).catch(() => undefined);
      })
      .catch(() => undefined)
      .finally(() => {
        if (!cancelled) setReady(true);
      });
    // Changes from another device were merged into storage: refresh the household in memory.
    const offRemote = onRemoteApplied((keys) => {
      if (!keys.includes(DATA_KEY)) return;
      void loadStore().then((store) => {
        if (cancelled) return;
        setAccounts(store.accounts);
        setEmail(store.sessionEmail);
      });
    });
    return () => {
      cancelled = true;
      offRemote();
      stopSync();
    };
  }, []);

  const persist = useCallback((nextEmail: string | null, nextAccounts: Record<string, FamilyData>) => {
    setEmail(nextEmail);
    setAccounts(nextAccounts);
    void saveStore({ sessionEmail: nextEmail, accounts: nextAccounts });
  }, []);

  const family = email ? accounts[email] ?? null : null;

  /**
   * Apply App Store purchases only to the family account that owns them (BUG_CF_013).
   * Purchases belong to the Apple ID; this app scopes them to one family account with
   * StoreKit's appAccountToken and a keychain ledger that survives reinstalling.
   */
  const syncGrants = useCallback(
    async (grants: StoreGrant[], mode: OwnershipMode): Promise<{ accepted: StoreGrant[]; foreign: number }> => {
      const account = email;
      if (!account) return { accepted: [], foreign: 0 };
      const current = accountsRef.current[account];
      if (!current) return { accepted: [], foreign: 0 };
      const token = await accountToken(account);
      const ledger = await loadOwnerLedger();
      const scoped = scopeGrantsToAccount({ grants, accountToken: token, ledger, mode, family: current });
      if (Object.keys(scoped.claims).length) await saveOwnerLedger({ ...ledger, ...scoped.claims }).catch(() => undefined);
      if (mode === 'purchase' && scoped.accepted.length === 0) return { accepted: [], foreign: scoped.foreign.length };
      setAccounts((latest) => {
        const existing = latest[account];
        if (!existing) return latest;
        const updated =
          mode === 'purchase'
            ? scoped.accepted.reduce((family, grant) => applyNewPurchase(family, grant), existing)
            : applyStorePurchases(existing, scoped.accepted);
        const next = { ...latest, [account]: updated };
        void saveStore({ sessionEmail: account, accounts: next });
        return next;
      });
      return { accepted: scoped.accepted, foreign: scoped.foreign.length };
    },
    [email],
  );

  useEffect(() => {
    if (!ready || !email || Platform.OS === 'web') return;
    let cancelled = false;
    // Build 18: a quiet read of current entitlements. Never AppStore.sync at launch, so opening the app never asks for an Apple ID.
    void loadStoreGrants({ askAppleId: false }).then((result) => {
      if (cancelled || result.status !== 'restored') return;
      void syncGrants(result.grants, 'auto');
    });
    return () => {
      cancelled = true;
    };
  }, [ready, email, syncGrants]);

  // Keep a keychain copy of the signed-in household so it can be signed into after a reinstall (BUG_CF_012).
  useEffect(() => {
    if (!ready || !email || !family || Platform.OS === 'web' || isLocalProfile(email)) return;
    const timer = setTimeout(() => {
      void saveAccountBackup(email, family).catch(() => undefined);
    }, 1200);
    return () => clearTimeout(timer);
  }, [ready, email, family]);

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
      isPremium: family ? premiumActive(family) || devicePreviewActive() : false,
      storePremium: family ? premiumActive(family) : false,
      preview: currentPreview(),
      ageBand,
      childId,
      signUp: async (input) => {
        const normalised = input.email.trim().toLowerCase();
        if (accounts[normalised]) return ACCOUNT_EXISTS_MESSAGE;
        if (await deviceAccountExists(normalised)) return ACCOUNT_EXISTS_MESSAGE;
        const names = input.children.map((childProfile) => cleanDisplayName(childProfile.displayName)).filter(Boolean);
        if (!names.length) return 'Add at least one child. A display name is enough.';
        try {
          const nextFamily = createFamily({ ...input, email: normalised });
          const hash = await hashPassword(normalised, input.password);
          await setPasswordHash(normalised, hash);
          const nextAccounts = { ...accounts, [normalised]: nextFamily };
          await saveStore({ sessionEmail: normalised, accounts: nextAccounts });
          await saveAccountBackup(normalised, nextFamily).catch(() => false);
          setEmail(normalised);
          setAccounts(nextAccounts);
          return null;
        } catch (error) {
          const detail = error instanceof Error ? error.message : '';
          if (/timed out/i.test(detail)) return 'Saving took too long. Try again in a moment.';
          return 'Could not save this household on this phone. Try again.';
        }
      },
      startLocal: async (input) => {
        // A family already brought over from iCloud is opened rather than replaced.
        const nextFamily = accounts[LOCAL_PROFILE_KEY] ?? defaultLocalFamily(input ?? {});
        const nextAccounts = { ...accounts, [LOCAL_PROFILE_KEY]: nextFamily };
        await saveStore({ sessionEmail: LOCAL_PROFILE_KEY, accounts: nextAccounts }).catch(() => undefined);
        setEmail(LOCAL_PROFILE_KEY);
        setAccounts(nextAccounts);
      },
      isLocal: isLocalProfile(email),
      linkAccount: async (parentName, rawEmail, password) => {
        const normalised = rawEmail.trim().toLowerCase();
        if (!validateEmail(normalised)) return 'Enter a valid email. It stays on this device.';
        if (!validatePassword(password)) return 'Choose a password of at least 8 characters.';
        if (accounts[normalised] || (await deviceAccountExists(normalised))) return ACCOUNT_EXISTS_MESSAGE;
        const linked = linkLocalProfile(accounts, normalised, parentName);
        if (!linked) return 'Could not add this email. Try again.';
        try {
          await setPasswordHash(normalised, await hashPassword(normalised, password));
          await saveStore({ sessionEmail: linked.key, accounts: linked.accounts });
          await saveAccountBackup(linked.key, linked.accounts[linked.key]).catch(() => false);
        } catch {
          return 'Could not save the account on this phone. Try again.';
        }
        persist(linked.key, linked.accounts);
        return null;
      },
      setParentName: (name) => {
        const clean = cleanDisplayName(name);
        if (clean) updateFamily((current) => ({ ...current, parentName: clean }));
      },
      signIn: async (rawEmail, password) => {
        const normalised = rawEmail.trim().toLowerCase();
        const existing = accounts[normalised];
        const stored = await getPasswordHash(normalised);
        if (!existing && !stored) return 'No family account with that email is on this iPhone. Tap Begin to set one up.';
        const hash = await hashPassword(normalised, password);
        if (!stored || stored !== hash) return 'That password does not match the account on this iPhone.';
        // After a reinstall AsyncStorage is empty but the keychain still has the account (BUG_CF_012).
        const restored = existing ?? (await loadAccountBackup(normalised)) ?? minimalFamilyFor(normalised);
        const nextAccounts = { ...accounts, [normalised]: restored };
        await saveStore({ sessionEmail: normalised, accounts: nextAccounts }).catch(() => undefined);
        persist(normalised, nextAccounts);
        return null;
      },
      accountStatus: async (rawEmail) => {
        const normalised = rawEmail.trim().toLowerCase();
        if (accounts[normalised]) return 'device';
        return (await deviceAccountExists(normalised)) ? 'device' : 'none';
      },
      forgetDeviceAccount: async (rawEmail) => {
        const normalised = rawEmail.trim().toLowerCase();
        await clearPasswordHash(normalised);
        await clearAccountBackup(normalised);
        const next = { ...accounts };
        delete next[normalised];
        persist(email === normalised ? null : email, next);
      },
      signOut: async () => {
        persist(null, accounts);
      },
      updateFamily,
      setActiveChild: (id) => updateFamily((current) => pickChild(current, id)),
      setAgeBand: (band) => updateFamily((current) => pickAgeBand(current, band)),
      setReminders: (prefs) => updateFamily((current) => ({ ...current, reminders: prefs, notificationsEnabled: anyReminderOn(prefs) })),
      recordLockedTap: () => updateFamily((current) => (premiumActive(current) ? current : { ...current, nudges: countLockedTap(current.nudges) })),
      nudgeSeen: (today) => updateFamily((current) => ({ ...current, nudges: markNudgeShown(current.nudges, today) })),
      firstWinSeen: () => updateFamily((current) => ({ ...current, nudges: markFirstWinShown(current.nudges) })),
      markTasted: (route) => updateFamily((current) => ((current.tasted ?? []).includes(route) ? current : { ...current, tasted: [...(current.tasted ?? []), route] })),
      addChild: (displayName, band) => {
        const name = cleanDisplayName(displayName);
        if (!name || !family) return 'Enter a display name.';
        if (!canAddChild(family.children.length, premiumActive(family))) return ADD_CHILD_PREMIUM_MESSAGE;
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
      markProgress: (kind, id, status, detail) => {
        updateFamily((current) => {
          const firstOpen = (kind === 'story' || kind === 'prayer') && !current.progress[progressKey(childId, kind, id)] && !premiumActive(current);
          const next = setProgress(current, childId, kind, id, status, new Date().toISOString(), detail);
          return firstOpen ? { ...next, nudges: countFreeOpen(next.nudges, localIso()) } : next;
        });
      },
      progressFor: (kind, id) => (family ? family.progress[progressKey(childId, kind, id)] ?? null : null),
      markTask: (date, task) => updateFamily((current) => toggleTask(current, childId, date, task)),
      recordTask: (task) => updateFamily((current) => addTaskOnce(current, childId, recordDate(current.previewDate, localIso()), task)),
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
      purchasePlan: async (plan) => {
        const token = email ? await accountToken(email) : null;
        const result = await requestStorePurchase(plan === 'annual' ? ANNUAL_PRODUCT_ID : MONTHLY_PRODUCT_ID, token);
        if (result.status !== 'purchased') return result;
        const synced = await syncGrants(result.grants, 'purchase');
        if (!synced.accepted.length && synced.foreign) return { status: 'error', message: FOREIGN_PURCHASE_MESSAGE };
        // Build 21: a yearly free trial gets one local reminder on day 5.
        if (plan === 'annual' && synced.accepted.some((g) => g.productId === ANNUAL_PRODUCT_ID && g.introductory)) void startTrialReminder();
        return result;
      },
      restorePurchases: async () => {
        const result = await loadStoreGrants({ askAppleId: true });
        if (result.status !== 'restored') return result;
        const synced = await syncGrants(result.grants, 'restore');
        // Build 21: restoring ends the trial reminder unless the yearly trial is still the active purchase.
        if (!synced.accepted.some((g) => g.introductory)) void cancelTrialReminder();
        if (!synced.accepted.length && synced.foreign) return { status: 'error', message: FOREIGN_PURCHASE_MESSAGE };
        return { status: 'restored', grants: synced.accepted };
      },
      exportPayload: () =>
        JSON.stringify(
          {
            exportedAt: new Date().toISOString(),
            note: 'Local export from Catholic Family. No password is included. This demo has no server copy.',
            email,
            family: family ? { ...family, parentControls: family.parentControls ? { lockOnOpen: family.parentControls.lockOnOpen } : undefined } : null,
          },
          null,
          2,
        ),
      deleteAccount: async () => {
        if (!email) return;
        await clearPasswordHash(email);
        await clearAccountBackup(email);
        try {
          const token = await accountToken(email);
          await saveOwnerLedger(releaseOwnership(await loadOwnerLedger(), token));
        } catch {
          // Ledger cleanup is best effort.
        }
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
  }, [accounts, email, family, persist, ready, syncGrants, updateFamily, conversionTick]);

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
