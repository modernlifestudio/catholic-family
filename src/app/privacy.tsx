import { router } from 'expo-router';
import { AppText, Button, Card, Screen } from '../components/ui';
import { SUPPORT_EMAIL } from '../config/offers';
import { useT } from '../i18n/useT';
import { contactSupport } from '../logic/deviceActions';

export default function PrivacyScreen() {
  const t = useT();
  return (
    <Screen back title={t('privacy_title')}>
      <Card>
        <AppText variant="heading">{t('privacy_on_device')}</AppText>
        <AppText>{t('privacy_on_device_body')}</AppText>
      </Card>
      <Card>
        <AppText variant="heading">{t('privacy_faith')}</AppText>
        <AppText>{t('privacy_faith_body')}</AppText>
      </Card>
      <Card>
        <AppText variant="heading">{t('privacy_help')}</AppText>
        <AppText>{t('privacy_help_body')}</AppText>
        <AppText variant="small">{SUPPORT_EMAIL}</AppText>
        <Button label={t('contact')} tone="secondary" onPress={() => void contactSupport()} />
      </Card>
      <Button label={t('privacy_settings')} onPress={() => router.push('/settings')} />
      <AppText variant="small">{t('privacy_free')}</AppText>
    </Screen>
  );
}
