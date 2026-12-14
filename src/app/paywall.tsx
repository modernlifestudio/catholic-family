import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { AppText, Banner, Button, Screen, TextLink } from '../components/ui';
import { PRIVACY_POLICY_URL, TERMS_OF_USE_URL } from '../config/offers';
import { SUBSCRIPTION, priceLine } from '../config/subscription';
import { openExternal } from '../logic/deviceActions';
import { premiumActive } from '../logic/family';
import { FREE_VS_PREMIUM } from '../logic/premium';
import type { PurchaseResult } from '../logic/storeKit';
import { useStorePrices } from '../logic/storePrices';
import { useParentGate } from '../features/ParentGate';
import { useFamily } from '../state/FamilyContext';
import { useTheme } from '../theme/ThemeContext';

/** Build 22: lead with the Catholic year for one child; Bible stories and games come after (free apps have those). */
export const PAYWALL_HEADLINE = 'The whole Catholic year for your family, in one place';
export const PAYWALL_BENEFITS = [
  'Every Sunday’s Mass, explained for your child’s age',
  'A plan for every day of the Church year, with Advent and Lent',
  'All 156 Bible stories and 436 saints, growing with your child from 2 to 18',
  'Every game, quiz and colouring page, with no daily limit',
  'No extra purchases, ever',
];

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
  const { palette } = useTheme();
  const { requireParent } = useParentGate();
  const [plan, setPlan] = useState<'annual' | 'monthly'>('annual');
  const [note, setNote] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  if (!family) return null;
  const entitled = premiumActive(family);
  const annualPrice = storePrices[SUBSCRIPTION.annual.id] ?? priceLine('annual', family.country).split(' ')[0];
  const monthlyPrice = storePrices[SUBSCRIPTION.monthly.id] ?? priceLine('monthly', family.country).split(' ')[0];

  const run = async (key: string, action: () => Promise<PurchaseResult>) => {
    if (key !== 'restore' && !(await requireParent())) return;
    setBusy(key);
    setNote(null);
    const result = await action();
    setBusy(null);
    if (result.status === 'restored' && result.grants.length === 0) return setNote('No purchases were found for this Apple ID.');
    if (result.status === 'purchased' || result.status === 'restored') return setNote(result.status === 'restored' ? 'Purchases restored.' : 'Purchase confirmed. Welcome!');
    setNote(resultMessage(result));
  };

  const PlanCard = ({ id, title, price, line, badge }: { id: 'annual' | 'monthly'; title: string; price: string; line: string; badge?: string }) => {
    const selected = plan === id;
    return (
      <Pressable
        testID={'paywall-plan-' + id}
        accessibilityRole="radio"
        accessibilityState={{ selected }}
        accessibilityLabel={title + ', ' + price}
        onPress={() => setPlan(id)}
        style={{ flex: 1, minHeight: 132, borderRadius: 20, borderWidth: selected ? 3 : 1.5, borderColor: selected ? palette.ink : palette.line, backgroundColor: palette.surface, padding: 16, gap: 6 }}
      >
        {badge ? (
          <View style={{ alignSelf: 'flex-start', backgroundColor: palette.gold, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 3 }}>
            <AppText variant="small" color="#FFFFFF" style={{ fontWeight: '700' }}>{badge}</AppText>
          </View>
        ) : <View style={{ height: 22 }} />}
        <AppText variant="heading">{title}</AppText>
        <AppText variant="title">{price}</AppText>
        <AppText variant="small">{line}</AppText>
      </Pressable>
    );
  };

  return (
    <Screen back title="Premium">
      {note ? <Banner tone={/confirmed|restored/i.test(note) ? 'sage' : 'danger'} text={note} /> : null}
      <AppText variant="display">{PAYWALL_HEADLINE}</AppText>
      <View style={{ gap: 12 }}>
        {PAYWALL_BENEFITS.map((line) => (
          <View key={line} style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
            <View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: palette.goldSoft, alignItems: 'center', justifyContent: 'center' }}>
              <AppText color={palette.gold} style={{ fontWeight: '700' }}>✓</AppText>
            </View>
            <AppText style={{ flex: 1, fontSize: 18 }}>{line}</AppText>
          </View>
        ))}
      </View>
      <View testID="paywall-matrix" style={{ borderRadius: 20, borderWidth: 1, borderColor: palette.line, backgroundColor: palette.surface, overflow: 'hidden' }}>
        <View style={{ flexDirection: 'row', paddingHorizontal: 14, paddingVertical: 10, backgroundColor: palette.surfaceAlt }}>
          <AppText variant="label" style={{ flex: 1 }}>Free</AppText>
          <AppText variant="label" style={{ flex: 1 }}>Premium</AppText>
        </View>
        {FREE_VS_PREMIUM.map((row) => (
          <View key={row.area} style={{ paddingHorizontal: 14, paddingVertical: 10, borderTopWidth: 1, borderTopColor: palette.line, gap: 4 }}>
            <AppText style={{ fontWeight: '700' }}>{row.area}</AppText>
            <View style={{ flexDirection: 'row', gap: 12 }}>
              <AppText variant="small" style={{ flex: 1 }}>{row.free}</AppText>
              <AppText variant="small" color={palette.ink} style={{ flex: 1, fontWeight: '600' }}>{row.premium}</AppText>
            </View>
          </View>
        ))}
      </View>
      {entitled ? (
        <Banner tone="sage" text="You have Premium. Everything is open." />
      ) : (
        <>
          <View style={{ flexDirection: 'row', gap: 12 }}>
            <PlanCard id="annual" title="Yearly" price={annualPrice} line="7 days free, then per year" badge="Save 50%" />
            <PlanCard id="monthly" title="Monthly" price={monthlyPrice} line="per month, no trial" />
          </View>
          <Button
            testID="paywall-continue"
            label={busy && busy !== 'restore' ? 'Contacting the App Store…' : plan === 'annual' ? 'Start 7-day free trial' : 'Subscribe monthly'}
            disabled={!!busy}
            onPress={() => void run(plan, () => purchasePlan(plan))}
          />
          <AppText variant="small" style={{ textAlign: 'center' }}>
            {plan === 'annual' ? 'Free for 7 days, then ' + annualPrice + ' a year.' : monthlyPrice + ' a month.'} Renews automatically. Cancel any time in your Apple ID settings, at least 24 hours before renewal.
          </AppText>
        </>
      )}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 18, justifyContent: 'center' }}>
        <TextLink label={busy === 'restore' ? 'Restoring…' : 'Restore purchases'} accessibilityRole="button" onPress={() => void run('restore', () => restorePurchases())} />
        <TextLink label="Terms" onPress={() => void openExternal(TERMS_OF_USE_URL)} />
        <TextLink label="Privacy" onPress={() => void openExternal(PRIVACY_POLICY_URL)} />
      </View>
    </Screen>
  );
}
