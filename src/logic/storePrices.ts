import { useEffect, useState } from 'react';
import { Platform } from 'react-native';
import { SEASONAL_PACKS } from '../config/offers';
import { SUBSCRIPTION } from '../config/subscription';

const SUBSCRIPTION_IDS = [SUBSCRIPTION.annual.id, SUBSCRIPTION.monthly.id];
const PACK_IDS = SEASONAL_PACKS.map((pack) => pack.id);

type StoreItem = {
  id?: string;
  productId?: string;
  displayPrice?: string;
};

function itemId(item: StoreItem): string | undefined {
  return item.id || item.productId;
}

/** StoreKit prices when the App Store returns them. Empty on web and before a store connection. */
export function useStorePrices(): Record<string, string> {
  const [prices, setPrices] = useState<Record<string, string>>({});
  useEffect(() => {
    if (Platform.OS === 'web') return;
    let cancelled = false;
    (async () => {
      try {
        const iap = await import('expo-iap');
        await iap.initConnection();
        const subscriptions = (await iap.fetchProducts({ skus: SUBSCRIPTION_IDS, type: 'subs' })) as StoreItem[] | null;
        const packs = (await iap.fetchProducts({ skus: PACK_IDS, type: 'in-app' })) as StoreItem[] | null;
        const next: Record<string, string> = {};
        for (const item of [...(subscriptions ?? []), ...(packs ?? [])]) {
          const id = itemId(item);
          if (id && item.displayPrice) next[id] = item.displayPrice;
        }
        if (!cancelled) setPrices(next);
      } catch {
        // StoreKit is absent on web and until the App Store products are available.
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);
  return prices;
}
