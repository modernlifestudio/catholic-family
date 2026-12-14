import { Linking, Share } from 'react-native';
import { SHARE_MESSAGE, STORE_LISTING_URL, mailtoSupport } from '../config/offers';

let externalGuard: (() => Promise<boolean>) | null = null;

/** Parental controls register a parent check here; every link that leaves the app passes it first. */
export function setExternalGuard(guard: (() => Promise<boolean>) | null): void {
  externalGuard = guard;
}

/** Build 22: the same parent check, for the "For grown-ups" link on child screens. */
export function askParent(): Promise<boolean> {
  return parentAllows();
}

async function parentAllows(): Promise<boolean> {
  return externalGuard ? externalGuard() : true;
}

export async function shareApp(): Promise<boolean> {
  if (!(await parentAllows())) return true;
  try {
    await Share.share({ message: SHARE_MESSAGE, title: 'Catholic Family' });
    return true;
  } catch {
    return false;
  }
}

/** Store review sheet when the phone offers it. Otherwise the store listing, never a custom dialog. */
export async function reviewApp(): Promise<void> {
  try {
    const storeReview = (await import('expo-store-review')) as {
      isAvailableAsync?: () => Promise<boolean>;
      requestReview?: () => Promise<void>;
    };
    if (storeReview.isAvailableAsync && storeReview.requestReview && (await storeReview.isAvailableAsync())) {
      await storeReview.requestReview();
      return;
    }
  } catch {
    // Web and unsigned builds have no store sheet. The listing is the polite path.
  }
  if (!(await parentAllows())) return;
  const can = await Linking.canOpenURL(STORE_LISTING_URL).catch(() => false);
  if (can) await Linking.openURL(STORE_LISTING_URL);
}

export async function contactSupport(): Promise<void> {
  if (!(await parentAllows())) return;
  const url = mailtoSupport();
  const can = await Linking.canOpenURL(url).catch(() => true);
  if (can) await Linking.openURL(url);
}

export async function openExternal(url: string): Promise<void> {
  if (!(await parentAllows())) return;
  const can = await Linking.canOpenURL(url).catch(() => false);
  if (can) await Linking.openURL(url);
}
