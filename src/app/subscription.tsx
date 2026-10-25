import { AppText, Banner, Button, Card, Screen } from '../components/ui';
import { SUBSCRIPTION } from '../config/subscription';
import type { SubscriptionState } from '../logic/family';
import { useFamily } from '../state/FamilyContext';

export default function SubscriptionScreen() {
  const { family, setSubscription } = useFamily();
  if (!family) return null;
  const { subscription } = family;
  const apply = (next: SubscriptionState) => setSubscription(next);
  return (
    <Screen back title="Subscription" kicker="Local demo states">
      <Card>
        <AppText variant="label">Current</AppText>
        <AppText variant="heading">
          {subscription.plan} · {subscription.status}
        </AppText>
        <AppText variant="small">
          Configured prices: {SUBSCRIPTION.annual.label} or {SUBSCRIPTION.monthly.label}. Trial days: {SUBSCRIPTION.trialDays}.
        </AppText>
      </Card>
      <Banner text="Restore, grace, billing errors, and expiry are simulated so the screens exist. No card data is collected. A real app must use StoreKit or Google Play Billing, not a web checkout, for digital content." />
      <Button label="Restore purchases" tone="secondary" onPress={() => apply(subscription)} />
      <AppText variant="small">
        Restore checked this device only. There is no App Store receipt. Turn on demo Premium in Settings if you are reviewing the unlocked library.
      </AppText>
      <Button label="Simulate grace period" tone="secondary" onPress={() => apply({ ...subscription, plan: subscription.plan === 'free' ? 'annual' : subscription.plan, status: 'grace' })} />
      <Button label="Simulate a billing problem" tone="secondary" onPress={() => apply({ ...subscription, status: 'billing_error' })} />
      <Button label="Simulate expiry" tone="secondary" onPress={() => apply({ ...subscription, status: 'expired', plan: 'free' })} />
      <Button label="Return to free" tone="ghost" onPress={() => apply({ plan: 'free', status: 'free', renewsOrExpiresOn: null })} />
      <AppText variant="small">
        When App Store billing is connected, families manage or cancel in iOS Settings → Apple ID → Subscriptions. Refunds are handled by Apple. This demo cannot cancel a store subscription because none exists.
      </AppText>
    </Screen>
  );
}
