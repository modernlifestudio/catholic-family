import { Redirect } from 'expo-router';
import { isFirstOpen } from './trial';
import { View } from 'react-native';
import { AppText, Logo, Screen } from '../components/ui';
import { useFamily } from '../state/FamilyContext';

export default function Gate() {
  const { ready, email, family } = useFamily();
  if (!ready) {
    return (
      <Screen scroll={false}>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, minHeight: 420 }}>
          <Logo />
          <AppText variant="title">Catholic Family</AppText>
          <AppText variant="small">Opening your library…</AppText>
        </View>
      </Screen>
    );
  }
  if (!email || !family) return <Redirect href="/welcome" />;
  if (!family.onboarded) return <Redirect href="/onboarding" />;
  return <Redirect href={isFirstOpen() ? '/trial' : '/(tabs)'} />;
}
