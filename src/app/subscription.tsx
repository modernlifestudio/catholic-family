import { router } from 'expo-router';
import { useState } from 'react';
import { AppText, Button, Card, Screen } from '../components/ui';
import { SUBSCRIPTION, priceLine } from '../config/subscription';
import { useStorePrices } from '../logic/storePrices';
import { useT } from '../i18n/useT';
import { useFamily } from '../state/FamilyContext';

export default function SubscriptionScreen() {
  const { family, restorePurchases } = useFamily();
  const storePrices = useStorePrices();
  const t = useT();
  const [note, setNote] = useState<string | null>(null);
  if (!family) return null;
  const { subscription } = family;
  const label =
    subscription.status === 'trial'
      ? t('sub_trial')
      : subscription.plan === 'annual'
        ? t('sub_annual')
        : subscription.plan === 'monthly'
          ? t('sub_monthly')
          : t('sub_free');
  return (
    <Screen back title={t('sub_title')} kicker={t('sub_current')}>
      <Card>
        <AppText variant="label">{t('sub_current')}</AppText>
        <AppText variant="heading">{label}</AppText>
        {subscription.renewsOrExpiresOn ? <AppText variant="small">{subscription.renewsOrExpiresOn}</AppText> : null}
        <AppText variant="small">{storePrices[SUBSCRIPTION.annual.id] ? `${storePrices[SUBSCRIPTION.annual.id]} per year` : priceLine('annual', family.country)}</AppText>
        <AppText variant="small">{storePrices[SUBSCRIPTION.monthly.id] ? `${storePrices[SUBSCRIPTION.monthly.id]} per month` : priceLine('monthly', family.country)}</AppText>
        <AppText variant="small">{t('paywall_trial')}</AppText>
      </Card>
      <Button
        testID="subscription-restore"
        label={t('restore')}
        onPress={() => {
          setNote(null);
          void restorePurchases().then((result) => {
            if (result.status === 'restored' && result.grants.length > 0) setNote(t('sub_restore_ok'));
            else if (result.status === 'restored') setNote(t('sub_restore_none'));
            else if (result.status === 'unavailable' || result.status === 'error') setNote(result.message);
          });
        }}
      />
      <Button label={t('sub_manage')} tone="secondary" onPress={() => router.push('/paywall')} />
      <AppText variant="small">{t('sub_store')}</AppText>
      {note ? <AppText>{note}</AppText> : null}
    </Screen>
  );
}
