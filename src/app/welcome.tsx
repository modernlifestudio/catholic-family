import { Redirect, router } from 'expo-router';
import { View } from 'react-native';
import { AppText, Button, Logo, Screen } from '../components/ui';
import { useFamily } from '../state/FamilyContext';
import { colors } from '../theme/tokens';

export default function Welcome() {
  const { email, family } = useFamily();
  if (email && family?.onboarded) return <Redirect href="/(tabs)" />;

  return (
    <Screen>
      <View style={{ alignItems: 'center', gap: 12, marginTop: 28 }}>
        <Logo size={88} />
        <AppText variant="display" style={{ textAlign: 'center' }}>
          Catholic Family
        </AppText>
        <AppText style={{ textAlign: 'center' }}>
          Raising your children in the faith, with a plan short enough to keep.
        </AppText>
      </View>
      <View style={{ gap: 10, marginTop: 12 }}>
        {[
          'A daily plan shaped to each child’s age.',
          'Stories, saints, prayers, and games from one reviewed library.',
          'You hold the account. Children do not message anyone.',
        ].map((line) => (
          <View key={line} style={{ flexDirection: 'row', gap: 10 }}>
            <AppText color={colors.gold}>✦</AppText>
            <AppText style={{ flex: 1 }}>{line}</AppText>
          </View>
        ))}
      </View>
      <AppText variant="small">
        The bundled library is an approved draft and still needs human theological review. Quotations and prayers are taken from that library, not written for this screen.
      </AppText>
      <Button testID="welcome-begin" label="Begin" onPress={() => router.push('/onboarding')} />
      <Button testID="welcome-sign-in" label="I already have an account" tone="secondary" onPress={() => router.push('/sign-in')} />
    </Screen>
  );
}
