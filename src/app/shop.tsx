import { Redirect } from 'expo-router';

/** Build 18: no separate purchases. Everything is in the one subscription. */
export default function Shop() {
  return <Redirect href="/paywall" />;
}
