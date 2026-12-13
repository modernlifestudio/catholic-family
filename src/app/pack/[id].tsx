import { Redirect } from 'expo-router';

/** Build 18: season packs are no longer sold. Every season is included in the one subscription. */
export default function PackScreen() {
  return <Redirect href="/paywall" />;
}
