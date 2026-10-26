import { Linking, Share } from 'react-native';
import { SHARE_MESSAGE, STORE_LISTING_URL, mailtoSupport } from '../config/offers';

export async function shareApp(): Promise<boolean> {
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
  const can = await Linking.canOpenURL(STORE_LISTING_URL).catch(() => false);
  if (can) await Linking.openURL(STORE_LISTING_URL);
}

export async function contactSupport(): Promise<void> {
  const url = mailtoSupport();
  const can = await Linking.canOpenURL(url).catch(() => true);
  if (can) await Linking.openURL(url);
}

export async function openExternal(url: string): Promise<void> {
  const can = await Linking.canOpenURL(url).catch(() => false);
  if (can) await Linking.openURL(url);
}
