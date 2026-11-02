import { addDays, localIso } from './dates';
import type { FamilyData, SubscriptionState } from './family';
import { ANNUAL_PRODUCT_ID, MONTHLY_PRODUCT_ID, PACK_PRODUCT_IDS } from './products';

export type StoreGrant = {
  productId: string;
  /** StoreKit purchase state. Missing means the store already returned it as owned. */
  state?: 'pending' | 'purchased' | 'unknown' | string;
  revoked?: boolean;
  /** ISO date (YYYY-MM-DD) when a subscription expires, if StoreKit sent one. */
  expiresOn?: string | null;
  introductory?: boolean;
};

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
  const packs = active.filter((grant) => PACKS.has(grant.productId)).map((grant) => grant.productId);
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
