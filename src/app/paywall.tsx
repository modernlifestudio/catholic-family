import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { AppText, Banner, Button, Card, Screen } from '../components/ui';
import { TERMS_OF_USE_URL } from '../config/offers';
import { PRIVACY_POLICY_URL } from '../config/offers';
import { SUBSCRIPTION, priceLine } from '../config/subscription';
import { useT } from '../i18n/useT';
import { openExternal } from '../logic/deviceActions';
import { premiumActive } from '../logic/family';
import type { PurchaseResult } from '../logic/storeKit';
import { useStorePrices } from '../logic/storePrices';
import { useParentGate } from '../features/ParentGate';
import { bibleStories, guides, prayers, printables, quizzes, saints } from '../content/catalog';
import { useFamily } from '../state/FamilyContext';

function resultMessage(result: PurchaseResult): string | null {
  if (result.status === 'purchased' || result.status === 'restored') return null;
  if (result.status === 'cancelled') return 'Purchase cancelled.';
  if (result.status === 'pending') return 'The purchase is pending. Nothing is unlocked until the App Store finishes it.';
  if (result.status === 'unavailable' || result.status === 'error') return result.message;
  return null;
}

export default function Paywall() {
  const { family, purchasePlan, restorePurchases } = useFamily();
  const storePrices = useStorePrices();
  const t = useT();
  const { requireParent } = useParentGate();
  const [note, setNote] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  if (!family) return null;
  const country = family.country;
  const entitled = premiumActive(family);
  const annualPrice = storePrices[SUBSCRIPTION.annual.id] ?? priceLine('annual', country);
  const monthlyPrice = storePrices[SUBSCRIPTION.monthly.id] ?? priceLine('monthly', country);

  const run = async (key: string, action: () => Promise<PurchaseResult>) => {
    if (key !== 'restore' && !(await requireParent())) return;
    setBusy(key);
    setNote(null);
    const result = await action();
    setBusy(null);
    if (result.status === 'restored' && result.grants.length === 0) {
      setNote('No purchases were found for this Apple ID.');
      return;
    }
    if (result.status === 'purchased' || result.status === 'restored') {
      setNote(result.status === 'restored' ? 'Purchases restored.' : 'Purchase confirmed.');
      return;
    }
    setNote(resultMessage(result));
  };

  return (
    <Screen back title={t('paywall_title')} kicker={t('paywall_kicker')}>
      {note ? <Banner tone={note.includes('confirmed') || note.includes('restored') ? 'sage' : 'danger'} text={note} /> : null}
      <Card>
        <AppText variant="heading">{t('paywall_free')}</AppText>
        <AppText>{t('paywall_free_body')}</AppText>
        <AppText variant="small">{t('paywall_free_note')}</AppText>
      </Card>
      <Card>
        <AppText variant="label">Premium includes, for every child in the household</AppText>
        <AppText variant="small">• {prayers.length} prayers · {quizzes.length} quizzes · {bibleStories.filter((s) => s.kind === 'bible-story').length} Bible stories</AppText>
        <AppText variant="small">• {saints.length} saints · {guides.length} parent guides · {printables.length} printables</AppText>
        <AppText variant="small">• Every season programme and every Advent and Lent dinner-table card</AppText>
      </Card>
      <Card>
        <AppText variant="label">1 year · auto-renewable</AppText>
        <AppText variant="title">{annualPrice}</AppText>
        <AppText>{t('paywall_hero')}</AppText>
        <AppText variant="small">
          New subscribers get a 7-day free trial from the App Store, then {annualPrice} per year. The subscription renews automatically unless you cancel at least 24 hours before the trial or the current period ends. Payment is charged to your Apple ID.
        </AppText>
        {entitled ? <AppText variant="small">{t('paywall_included')}</AppText> : null}
        <Button
          testID="paywall-trial"
          label={busy === 'annual' ? 'Contacting the App Store…' : t('paywall_trial')}
          disabled={!!busy}
          onPress={() => void run('annual', () => purchasePlan('annual'))}
        />
      </Card>
      <Card>
        <AppText variant="label">1 month · auto-renewable</AppText>
        <AppText variant="heading">{monthlyPrice}</AppText>
        <AppText variant="small">
          {monthlyPrice} per month. No free trial. It renews automatically unless you cancel at least 24 hours before the period ends. Payment is charged to your Apple ID.
        </AppText>
        <Button
          testID="paywall-monthly"
          label={busy === 'monthly' ? 'Contacting the App Store…' : t('paywall_monthly')}
          tone="secondary"
          disabled={!!busy}
          onPress={() => void run('monthly', () => purchasePlan('monthly'))}
        />
      </Card>
      <AppText variant="small">Manage or cancel in Settings, Apple ID, Subscriptions.</AppText>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 16 }}>
        <Pressable accessibilityRole="link" onPress={() => void openExternal(TERMS_OF_USE_URL)}>
          <AppText variant="small">Terms of Use</AppText>
        </Pressable>
        <Pressable accessibilityRole="link" onPress={() => void openExternal(PRIVACY_POLICY_URL)}>
          <AppText variant="small">Privacy Policy</AppText>
        </Pressable>
      </View>
      <Button label={t('paywall_seasons')} tone="secondary" onPress={() => router.push('/shop')} />
      <Button
        testID="paywall-restore"
        label={busy === 'restore' ? 'Restoring…' : t('restore')}
        tone="secondary"
        disabled={!!busy}
        onPress={() => void run('restore', () => restorePurchases())}
      />
    </Screen>
  );
}
