import type { StoreGrant } from './entitlements';

export type StorePurchase = {
  productId?: string | null;
  purchaseState?: string;
  revocationDateIOS?: number | null;
  expirationDateIOS?: number | null;
  offerIOS?: { type?: string } | null;
  id?: string | null;
  transactionId?: string | null;
  originalTransactionIdentifierIOS?: string | null;
  appAccountToken?: string | null;
};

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
  const transactionKey = purchase.originalTransactionIdentifierIOS || purchase.transactionId || purchase.id || null;
  return {
    productId,
    state: purchase.purchaseState,
    revoked,
    expiresOn,
    introductory,
    transactionKey,
    appAccountToken: purchase.appAccountToken || null,
  };
}

