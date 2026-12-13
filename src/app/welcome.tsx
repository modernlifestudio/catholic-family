import { Redirect, router } from 'expo-router';
import { isFirstOpen, markFirstOpen } from './trial';
import { View } from 'react-native';
import { AppText, Button, Logo, Screen } from '../components/ui';
import { useT } from '../i18n/useT';
import { useFamily } from '../state/FamilyContext';
import { colors } from '../theme/tokens';

export default function Welcome() {
  const { email, family, startLocal } = useFamily();
  const t = useT();
  if (email && family?.onboarded) return <Redirect href={isFirstOpen() ? '/trial' : '/(tabs)'} />;

  return (
    <Screen>
      <View style={{ alignItems: 'center', gap: 12, marginTop: 28 }}>
        <Logo size={88} />
        <AppText variant="display" style={{ textAlign: 'center' }}>
          Catholic Family
        </AppText>
        <AppText style={{ textAlign: 'center' }}>{t('welcome_tagline')}</AppText>
      </View>
      <View style={{ gap: 10, marginTop: 12 }}>
        {[t('welcome_1'), t('welcome_2'), t('welcome_3')].map((line) => (
          <View key={line} style={{ flexDirection: 'row', gap: 10 }}>
            <AppText color={colors.gold}>✦</AppText>
            <AppText style={{ flex: 1 }}>{line}</AppText>
          </View>
        ))}
      </View>
      <Button testID="welcome-begin" label={t('welcome_begin')} onPress={() => router.push('/onboarding')} />
      <Button
        testID="welcome-start-now"
        label="Start now, set up later"
        tone="secondary"
        onPress={() => { markFirstOpen(); void startLocal().then(() => router.replace('/trial')); }}
      />
      <Button testID="welcome-sign-in" label={t('welcome_signin')} tone="ghost" onPress={() => router.push('/sign-in')} />
    </Screen>
  );
}
