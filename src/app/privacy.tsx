import { router } from 'expo-router';
import { AppText, Button, Card, Screen } from '../components/ui';
import { DEVELOPER_WEBSITE, PRIVACY_POLICY_URL, SUPPORT_EMAIL } from '../config/offers';
import { useT } from '../i18n/useT';
import { contactSupport, openExternal } from '../logic/deviceActions';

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
        <AppText variant="small">{DEVELOPER_WEBSITE}</AppText>
        <AppText variant="small">{PRIVACY_POLICY_URL}</AppText>
        <Button label={t('contact')} tone="secondary" onPress={() => void contactSupport()} />
        <Button label={t('website')} tone="secondary" onPress={() => void openExternal(DEVELOPER_WEBSITE)} />
      </Card>
      <Button label={t('privacy_settings')} onPress={() => router.push('/settings')} />
      <AppText variant="small">{t('privacy_free')}</AppText>
    </Screen>
  );
}
