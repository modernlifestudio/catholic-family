import { router } from 'expo-router';
import { AppText, Banner, Button, Card, Screen } from '../components/ui';
import { SUBSCRIPTION } from '../config/subscription';
import { useFamily } from '../state/FamilyContext';

export default function Paywall() {
  const { family, isPremium, setSubscription } = useFamily();
  if (!family) return null;
  return (
    <Screen back title="Family subscription" kicker="One plan for every child">
      <Banner text="This build does not contact the App Store. Prices are configuration, and Premium here is a local flag for demos and review." />
      <Card>
        <AppText variant="heading">Free</AppText>
        <AppText>Early stories and saint notes, eight basic prayers, two quizzes for each age, four games, the Advent and Lent samples, four parent guides, and the first printable outline.</AppText>
        <AppText variant="small">Privacy, deletion, and parental controls are never locked.</AppText>
      </Card>
      <Card>
        <AppText variant="label">Annual</AppText>
        <AppText variant="title">{SUBSCRIPTION.annual.label}</AppText>
        <AppText>The rest of the library: stories, saints, prayers, quizzes, printables, Sunday companions, and seasonal programmes.</AppText>
        <Button
          label={isPremium && family.subscription.plan === 'annual' ? 'Annual demo is on' : 'Use annual demo'}
          onPress={() => setSubscription({ plan: 'annual', status: 'active', renewsOrExpiresOn: null })}
        />
      </Card>
      <Card>
        <AppText variant="label">Monthly</AppText>
        <AppText variant="title">{SUBSCRIPTION.monthly.label}</AppText>
        <Button
          label="Use monthly demo"
          tone="secondary"
          onPress={() => setSubscription({ plan: 'monthly', status: 'active', renewsOrExpiresOn: null })}
        />
      </Card>
      <Button label="Continue with the free library" tone="ghost" onPress={() => router.back()} />
      <Button label="Subscription details" tone="secondary" onPress={() => router.push('/subscription')} />
    </Screen>
  );
}
