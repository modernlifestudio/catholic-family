import { Platform } from 'react-native';
import type { StoreGrant } from './entitlements';
import { isSubscriptionId } from './products';

type StorePurchase = {
  productId?: string | null;
  purchaseState?: string;
  revocationDateIOS?: number | null;
  expirationDateIOS?: number | null;
  offerIOS?: { type?: string } | null;
};

export type PurchaseResult =
  | { status: 'purchased'; grants: StoreGrant[] }
  | { status: 'restored'; grants: StoreGrant[] }
  | { status: 'cancelled' }
  | { status: 'pending' }
  | { status: 'unavailable'; message: string }
  | { status: 'error'; message: string };

type IapModule = typeof import('expo-iap');

async function iap(): Promise<IapModule | null> {
  if (Platform.OS === 'web') return null;
  try {
    return await import('expo-iap');
  } catch {
    return null;
  }
}

function isoDate(ms: number | null | undefined): string | null {
  if (!ms) return null;
  const date = new Date(ms);
  if (Number.isNaN(date.getTime())) return null;
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

export function grantFromPurchase(purchase: StorePurchase): StoreGrant | null {
  const productId = purchase.productId;
  if (!productId) return null;
  const revoked = 'revocationDateIOS' in purchase && !!purchase.revocationDateIOS;
  const expiresOn = 'expirationDateIOS' in purchase ? isoDate(purchase.expirationDateIOS) : null;
  const introductory = 'offerIOS' in purchase && purchase.offerIOS?.type === 'introductory';
  return {
    productId,
    state: purchase.purchaseState,
    revoked,
    expiresOn,
    introductory,
  };
}

function messageFor(error: { code?: string; message?: string }): PurchaseResult {
  if (error.code === 'user-cancelled') return { status: 'cancelled' };
  if (error.code === 'deferred-payment' || error.code === 'pending') return { status: 'pending' };
  if (error.code === 'already-owned') return { status: 'error', message: 'This Apple ID already owns that.' };
  return { status: 'error', message: 'The App Store could not complete the purchase.' };
}

/** Ask StoreKit for one product. Unlocks nothing by itself. */
export async function requestStorePurchase(productId: string): Promise<PurchaseResult> {
  const store = await iap();
  if (!store) return { status: 'unavailable', message: 'Purchases are completed with the App Store on iPhone.' };
  try {
    await store.initConnection();
  } catch {
    return { status: 'unavailable', message: 'The App Store is not available right now.' };
  }
  return new Promise((resolve) => {
    let settled = false;
    const finish = (result: PurchaseResult) => {
      if (settled) return;
      settled = true;
      updated.remove();
      failed.remove();
      resolve(result);
    };
    const updated = store.purchaseUpdatedListener(async (purchase: StorePurchase) => {
      if (purchase.productId !== productId) return;
      const grant = grantFromPurchase(purchase);
      if (!grant || grant.state === 'pending') {
        finish({ status: 'pending' });
        return;
      }
      try {
        await store.finishTransaction({ purchase: purchase as never, isConsumable: false });
      } catch {
        finish({ status: 'error', message: 'The purchase could not be finished. Nothing was unlocked.' });
        return;
      }
      if (grant.state && grant.state !== 'purchased' && grant.state !== 'unknown') {
        finish({ status: 'error', message: 'The App Store did not confirm the purchase.' });
        return;
      }
      finish({ status: 'purchased', grants: [grant] });
    });
    const failed = store.purchaseErrorListener((error) => finish(messageFor(error)));
    void store
      .requestPurchase({
        request: {
          apple: { sku: productId },
          google: { skus: [productId] },
        },
        type: isSubscriptionId(productId) ? 'subs' : 'in-app',
      })
      .catch((error: { code?: string; message?: string }) => finish(messageFor(error ?? {})));
  });
}

/** Read current StoreKit entitlements. Finishes any transaction still open. */
export async function loadStoreGrants(): Promise<PurchaseResult> {
  const store = await iap();
  if (!store) return { status: 'unavailable', message: 'Restore is available on iPhone.' };
  try {
    await store.initConnection();
    await store.restorePurchases();
    const purchases = await store.getAvailablePurchases();
    for (const purchase of purchases) {
      try {
        await store.finishTransaction({ purchase: purchase as never, isConsumable: false });
      } catch {
        // Already finished transactions can be read without finishing again.
      }
    }
    const grants = purchases.map(grantFromPurchase).filter((grant): grant is StoreGrant => !!grant);
    return { status: 'restored', grants };
  } catch {
    return { status: 'error', message: 'Purchases could not be restored.' };
  }
}
