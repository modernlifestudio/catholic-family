import { addDays, localIso } from './dates';
import type { FamilyData, SubscriptionState } from './family';
import { ANNUAL_PRODUCT_ID, MONTHLY_PRODUCT_ID, PACK_PRODUCT_IDS, isSubscriptionId } from './products';

export type StoreGrant = {
  productId: string;
  /** StoreKit purchase state. Missing means the store already returned it as owned. */
  state?: 'pending' | 'purchased' | 'unknown' | string;
  revoked?: boolean;
  /** ISO date (YYYY-MM-DD) when a subscription expires, if StoreKit sent one. */
  expiresOn?: string | null;
  introductory?: boolean;
  /** Original transaction id (stable across renewals). Used to remember which account owns it. */
  transactionKey?: string | null;
  /** StoreKit appAccountToken set at purchase time for the family account that bought it. */
  appAccountToken?: string | null;
};

/** originalTransactionId -> account token, kept in the keychain so it survives a reinstall. */
export type OwnerLedger = Record<string, string>;

const PACKS = new Set<string>(PACK_PRODUCT_IDS);

function owned(grant: StoreGrant, today: string): boolean {
  if (grant.revoked) return false;
  if (grant.state === 'pending') return false;
  if (grant.state && grant.state !== 'purchased' && grant.state !== 'unknown') return false;
  if (grant.expiresOn && grant.expiresOn < today) return false;
  return true;
}

/** Apply only purchases the store has already returned. Does not invent a trial. */
export function applyStorePurchases(family: FamilyData, grants: StoreGrant[], today = localIso()): FamilyData {
  const active = grants.filter((grant) => owned(grant, today));
  const annual = active.find((grant) => grant.productId === ANNUAL_PRODUCT_ID);
  const monthly = active.find((grant) => grant.productId === MONTHLY_PRODUCT_ID);
  const packs = [...new Set(active.filter((grant) => PACKS.has(grant.productId)).map((grant) => grant.productId))];
  let subscription: SubscriptionState = { plan: 'free', status: 'free', renewsOrExpiresOn: null };
  if (annual) {
    subscription = {
      plan: 'annual',
      status: annual.introductory ? 'trial' : 'active',
      renewsOrExpiresOn: annual.expiresOn ?? (annual.introductory ? addDays(today, 7) : addDays(today, 365)),
    };
  } else if (monthly) {
    subscription = {
      plan: 'monthly',
      status: 'active',
      renewsOrExpiresOn: monthly.expiresOn ?? addDays(today, 30),
    };
  }
  return {
    ...family,
    subscription,
    ownedPacks: packs,
  };
}

/**
 * Apply one just-finished purchase without dropping what the account already had.
 * Buying a pack keeps the subscription; buying a subscription keeps the packs.
 */
export function applyNewPurchase(family: FamilyData, grant: StoreGrant, today = localIso()): FamilyData {
  const applied = applyStorePurchases(family, [grant], today);
  if (isSubscriptionId(grant.productId)) return { ...applied, ownedPacks: family.ownedPacks ?? [] };
  const packs = new Set([...(family.ownedPacks ?? []), ...(applied.ownedPacks ?? [])]);
  return { ...family, ownedPacks: [...packs] };
}

function sameToken(a: string | null | undefined, b: string | null | undefined): boolean {
  return !!a && !!b && a.trim().toLowerCase() === b.trim().toLowerCase();
}

/** Did this account already hold this product before ownership was tracked (build 7 / 8 data)? */
export function heldBefore(family: FamilyData, productId: string): boolean {
  if (productId === ANNUAL_PRODUCT_ID) return family.subscription.plan === 'annual' && family.subscription.status !== 'free';
  if (productId === MONTHLY_PRODUCT_ID) return family.subscription.plan === 'monthly' && family.subscription.status !== 'free';
  return (family.ownedPacks ?? []).includes(productId);
}

export type OwnershipMode =
  /** Quiet sync at launch or sign-in. Never hands an unowned purchase to a new account. */
  | 'auto'
  /** The parent tapped Restore Purchases on this account. */
  | 'restore'
  /** StoreKit just finished a purchase made from this account. */
  | 'purchase';

export type OwnershipResult = {
  accepted: StoreGrant[];
  /** New ledger entries to save (transactionKey -> this account's token). */
  claims: OwnerLedger;
  /** Grants that belong to a different family account. */
  foreign: StoreGrant[];
  /** Grants nobody owns yet that were not claimed in this mode. */
  unclaimed: StoreGrant[];
};

/**
 * Scope Apple ID purchases to the family account that bought them.
 * BUG_CF_013: build 7 applied every purchase on the Apple ID to whichever account was signed in,
 * so a brand-new account after a reinstall inherited another account's Premium.
 */
export function scopeGrantsToAccount(input: {
  grants: StoreGrant[];
  accountToken: string;
  ledger: OwnerLedger;
  mode: OwnershipMode;
  family: FamilyData;
}): OwnershipResult {
  const { grants, accountToken, ledger, mode, family } = input;
  const result: OwnershipResult = { accepted: [], claims: {}, foreign: [], unclaimed: [] };
  for (const grant of grants) {
    const key = grant.transactionKey ?? null;
    if (grant.appAccountToken) {
      if (sameToken(grant.appAccountToken, accountToken)) {
        result.accepted.push(grant);
        if (key && !sameToken(ledger[key], accountToken)) result.claims[key] = accountToken;
      } else {
        result.foreign.push(grant);
      }
      continue;
    }
    const owner = key ? ledger[key] : undefined;
    if (owner) {
      if (sameToken(owner, accountToken)) result.accepted.push(grant);
      else result.foreign.push(grant);
      continue;
    }
    const mayClaim = mode === 'purchase' || mode === 'restore' || heldBefore(family, grant.productId);
    if (mayClaim) {
      result.accepted.push(grant);
      if (key) result.claims[key] = accountToken;
    } else {
      result.unclaimed.push(grant);
    }
  }
  return result;
}

export const FOREIGN_PURCHASE_MESSAGE =
  'This Apple ID’s purchase belongs to another family account on this iPhone. Sign in to that account to use it.';

/** Remove one account's entries, for example when that account is deleted. */
export function releaseOwnership(ledger: OwnerLedger, accountToken: string): OwnerLedger {
  const next: OwnerLedger = {};
  for (const [key, owner] of Object.entries(ledger)) if (!sameToken(owner, accountToken)) next[key] = owner;
  return next;
}
