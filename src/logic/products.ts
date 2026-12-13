export const ANNUAL_PRODUCT_ID = 'catholic_family_annual';
export const MONTHLY_PRODUCT_ID = 'catholic_family_monthly';
/**
 * Legacy only (Build 18): season packs are no longer sold. Every season is included in the one subscription.
 * The ids stay so anyone who bought one before keeps it.
 */
export const PACK_PRODUCT_IDS = ['pack_advent_2026', 'pack_lent', 'pack_easter'] as const;

/** Build 18: the only products the app offers for sale. */
export const PRODUCTS_FOR_SALE = [ANNUAL_PRODUCT_ID, MONTHLY_PRODUCT_ID] as const;

export const SUBSCRIPTION_PRODUCT_IDS = [ANNUAL_PRODUCT_ID, MONTHLY_PRODUCT_ID] as const;

export const TERMS_OF_USE_URL = 'https://www.apple.com/legal/internet-services/itunes/dev/stdeula/';
export const PRIVACY_POLICY_URL = 'https://modernlife.studio/privacy-policy';

export function isSubscriptionId(productId: string): boolean {
  return productId === ANNUAL_PRODUCT_ID || productId === MONTHLY_PRODUCT_ID;
}
