import { router } from 'expo-router';
import { AppText, Button, Card, Screen } from '../components/ui';
import { SUBSCRIPTION, priceLine } from '../config/subscription';
import { useStorePrices } from '../logic/storePrices';
import { useT } from '../i18n/useT';
import { premiumActive } from '../logic/family';
import { useFamily } from '../state/FamilyContext';

export default function Paywall() {
  const { family, beginTrial, purchasePlan } = useFamily();
  const storePrices = useStorePrices();
  const t = useT();
  if (!family) return null;
  const country = family.country;
  const entitled = premiumActive(family);
  const trial = family.subscription.status === 'trial';
  return (
    <Screen back title={t('paywall_title')} kicker={t('paywall_kicker')}>
      <Card>
        <AppText variant="heading">{t('paywall_free')}</AppText>
        <AppText>{t('paywall_free_body')}</AppText>
        <AppText variant="small">{t('paywall_free_note')}</AppText>
      </Card>
      <Card>
        <AppText variant="label">{t('paywall_annual')}</AppText>
        <AppText variant="title">{storePrices[SUBSCRIPTION.annual.id] ? `${storePrices[SUBSCRIPTION.annual.id]} per year` : priceLine('annual', country)}</AppText>
        <AppText>{t('paywall_hero')}</AppText>
        {trial && family.subscription.renewsOrExpiresOn ? (
          <AppText variant="small">
            {t('paywall_trial_until')} {family.subscription.renewsOrExpiresOn}
          </AppText>
        ) : null}
        {entitled ? <AppText variant="small">{t('paywall_included')}</AppText> : null}
        <Button testID="paywall-trial" label={t('paywall_trial')} onPress={() => beginTrial()} />
        <Button testID="paywall-annual" label={t('paywall_subscribe')} tone="secondary" onPress={() => purchasePlan('annual')} />
      </Card>
      <Card>
        <AppText variant="label">{t('paywall_monthly')}</AppText>
        <AppText variant="heading">{storePrices[SUBSCRIPTION.monthly.id] ? `${storePrices[SUBSCRIPTION.monthly.id]} per month` : priceLine('monthly', country)}</AppText>
        <Button label={t('paywall_monthly')} tone="secondary" onPress={() => purchasePlan('monthly')} />
      </Card>
      <Button label={t('paywall_seasons')} tone="secondary" onPress={() => router.push('/shop')} />
      <Button testID="paywall-restore" label={t('restore')} tone="ghost" onPress={() => router.push('/subscription')} />
      <Button label={t('paywall_continue')} tone="ghost" onPress={() => router.back()} />
    </Screen>
  );
}
