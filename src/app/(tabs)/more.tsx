import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ChildSwitcher } from '../../components/ChildSwitcher';
import { YearSwitcher } from '../../components/YearSwitcher';
import { AppText, Button, Card, Screen } from '../../components/ui';
import { useFamily } from '../../state/FamilyContext';

export default function MoreScreen() {
  const { family } = useFamily();
  if (!family) return null;
  return (
    <Screen title="More" kicker={family.parentName}>
      <ChildSwitcher />
      <AppText variant="heading">Sunday cycle</AppText>
      <AppText variant="small">
        Auto follows the date you are viewing. Year A, Year B, and Year C are the three Sunday cycles in this library.
      </AppText>
      <YearSwitcher />
      <Card onPress={() => router.push('/(tabs)/family')}>
        <AppText variant="heading">Family</AppText>
        <AppText variant="small">Children, ages, and who is reading today.</AppText>
      </Card>
      <Card onPress={() => router.push('/plan')}>
        <AppText variant="heading">Today’s plan</AppText>
        <AppText variant="small">Prayer, Mass, a virtue, and something to talk about.</AppText>
      </Card>
      <Card onPress={() => router.push('/favourites')}>
        <AppText variant="heading">Favourites</AppText>
        <AppText variant="small">Prayers and stories you have saved.</AppText>
      </Card>
      <Card onPress={() => router.push('/progress')}>
        <AppText variant="heading">Progress</AppText>
        <AppText variant="small">What this child has already opened.</AppText>
      </Card>
      <Card onPress={() => router.push('/routines')}>
        <AppText variant="heading">Routines</AppText>
        <AppText variant="small">Morning, meals, and bedtime.</AppText>
      </Card>
      <Card onPress={() => router.push('/(tabs)/parent')}>
        <AppText variant="heading">Parent tips</AppText>
        <AppText variant="small">The same topics, coached for each age.</AppText>
      </Card>
      <Card onPress={() => router.push('/(tabs)/discover')}>
        <AppText variant="heading">Search the library</AppText>
        <AppText variant="small">Saints, stories, Mass companions, and guides.</AppText>
      </Card>
      <Button label="Settings" tone="secondary" onPress={() => router.push('/settings')} />
      <Button label="Subscription" tone="secondary" onPress={() => router.push('/subscription')} />
      <SessionTimer minutes={family.sessionLengthMin} />
      <AppText variant="small">
        Years A and C are an approved draft in the library files. That note stays in Settings. It is not shown on the children’s pages.
      </AppText>
    </Screen>
  );
}

function SessionTimer({ minutes }: { minutes: number }) {
  const [left, setLeft] = useState<number | null>(null);
  useEffect(() => {
    if (left == null || left <= 0) return;
    const timer = setTimeout(() => setLeft(left - 1), 1000);
    return () => clearTimeout(timer);
  }, [left]);
  return (
    <Card>
      <AppText variant="label">Session</AppText>
      {left == null ? (
        <Button label={`Start a ${minutes}-minute pause timer`} tone="secondary" onPress={() => setLeft(minutes * 60)} />
      ) : left <= 0 ? (
        <AppText>Time for a pause. Stay if the conversation is still alive.</AppText>
      ) : (
        <AppText variant="heading">
          {Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}
        </AppText>
      )}
    </Card>
  );
}
