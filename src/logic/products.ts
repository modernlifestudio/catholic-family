export const ANNUAL_PRODUCT_ID = 'catholic_family_annual';
export const MONTHLY_PRODUCT_ID = 'catholic_family_monthly';
export const PACK_PRODUCT_IDS = ['pack_advent_2026', 'pack_lent', 'pack_easter'] as const;

export const SUBSCRIPTION_PRODUCT_IDS = [ANNUAL_PRODUCT_ID, MONTHLY_PRODUCT_ID] as const;

export const TERMS_OF_USE_URL = 'https://www.apple.com/legal/internet-services/itunes/dev/stdeula/';
export const PRIVACY_POLICY_URL = 'https://modernlife.studio/privacy-policy';

export function isSubscriptionId(productId: string): boolean {
  return productId === ANNUAL_PRODUCT_ID || productId === MONTHLY_PRODUCT_ID;
}
