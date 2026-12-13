import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Redirect, router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Image, Pressable, View } from 'react-native';
import { AppText, Banner, Button, Screen, TextLink } from '../components/ui';
import { PRIVACY_POLICY_URL, TERMS_OF_USE_URL } from '../config/offers';
import { SUBSCRIPTION, priceLine } from '../config/subscription';
import { openExternal } from '../logic/deviceActions';
import { premiumActive } from '../logic/family';
import { useStorePrices } from '../logic/storePrices';
import { useParentGate } from '../features/ParentGate';
import { useFamily } from '../state/FamilyContext';
import { useTheme } from '../theme/ThemeContext';
import { SAVE_BADGE, trialCta, trialPlanLine, trialSmallPrint, type PlanId } from '../logic/conversion';
import { beginPreview, noteFirstOpen } from '../state/conversionStore';

/** Set the moment a new family is created, so the first open shows this screen once (cleared on leaving it). */
let firstOpen = false;
export function markFirstOpen(): void { firstOpen = true; }
export function isFirstOpen(): boolean { return firstOpen; }
function leave(): void { firstOpen = false; void beginPreview(); router.replace('/(tabs)'); }

type Icon = keyof typeof MaterialCommunityIcons.glyphMap;

/** Build 20: what Premium adds, shown once on first open. Honest numbers from the library. */
export const TRIAL_PROS: { icon: Icon; title: string; line: string }[] = [
  { icon: 'book-open-page-variant', title: 'All 156 Bible stories for each age', line: 'Matched to every age from 2 to 18' },
  { icon: 'puzzle', title: '100+ fresh games and colouring pages', line: 'Hundreds of rounds, so play never feels repetitive' },
  { icon: 'account-heart', title: '436 saints', line: 'A friend in heaven for every day of the year' },
  { icon: 'calendar-month-outline', title: 'The full family liturgical year', line: 'Every season and feast, ready each morning' },
  { icon: 'account-group', title: 'Unlimited children', line: 'Each child gets their own space' },
  { icon: 'check-decagram', title: 'Cancel any time', line: 'No extra purchases, ever' },
];
export const TRIAL_CTA = 'Start 7-Day Free Trial';
export const TRIAL_FREE = 'Continue with Free';

/**
 * Build 20 first-open welcome: shown once, straight after setup and before the Entry Hub.
 * "Continue with Free" never asks for an Apple ID. The trial button asks a grown-up first.
 */
export default function TrialWelcome() {
  const { family, purchasePlan } = useFamily();
  const { palette } = useTheme();
  const prices = useStorePrices();
  const { requireParent } = useParentGate();
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const [plan, setPlan] = useState<PlanId>('annual');
  useEffect(() => {
    void noteFirstOpen();
  }, []);
  if (!family) return <Redirect href="/" />;
  if (premiumActive(family)) { firstOpen = false; return <Redirect href="/(tabs)" />; }
  const annual = prices[SUBSCRIPTION.annual.id] ?? priceLine('annual', family.country).split(' ')[0];
  const monthly = prices[SUBSCRIPTION.monthly.id] ?? priceLine('monthly', family.country).split(' ')[0];
  const start = async () => {
    const chosen = plan;
    if (!(await requireParent())) return;
    setBusy(true);
    setNote(null);
    const result = await purchasePlan(chosen);
    setBusy(false);
    if (result.status === 'purchased' || result.status === 'restored') return leave();
    if (result.status === 'cancelled') return setNote('No problem. You can start the trial any time from Parents Space.');
    if (result.status === 'pending') return setNote('The App Store is still finishing this. Nothing is charged until it does.');
    setNote('message' in result && result.message ? result.message : 'The App Store is not available just now. Try again later.');
  };
  return (
    <Screen>
      <View style={{ alignItems: 'center', gap: 10, marginTop: 12 }}>
        <Image source={require('../../assets/icon.png')} style={{ width: 88, height: 88, borderRadius: 20 }} accessibilityLabel="Catholic Family" />
        <AppText variant="label">Welcome to Catholic Family</AppText>
        <AppText variant="display" style={{ textAlign: 'center' }}>Try everything free for 7 days</AppText>
      </View>
      {note ? <Banner tone="gold" text={note} /> : null}
      <View style={{ gap: 12 }} testID="trial-pros">
        {TRIAL_PROS.map((pro) => (
          <View key={pro.title} style={{ flexDirection: 'row', gap: 14, alignItems: 'center' }}>
            <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: palette.goldSoft, alignItems: 'center', justifyContent: 'center' }}>
              <MaterialCommunityIcons name={pro.icon} size={24} color={palette.gold} />
            </View>
            <View style={{ flex: 1 }}>
              <AppText style={{ fontWeight: '700' }}>{pro.title}</AppText>
              <AppText variant="small">{pro.line}</AppText>
            </View>
          </View>
        ))}
      </View>
      <View style={{ flexDirection: 'row', gap: 12 }} testID="trial-plans">
        <PlanCard id="annual" title="Yearly" price={annual} line={trialPlanLine('annual', annual, monthly)} badge={SAVE_BADGE} plan={plan} onPick={setPlan} />
        <PlanCard id="monthly" title="Monthly" price={monthly} line={trialPlanLine('monthly', annual, monthly)} plan={plan} onPick={setPlan} />
      </View>
      <Button testID="trial-start" label={busy ? 'Contacting the App Store…' : trialCta(plan)} disabled={busy} onPress={() => void start()} />
      <AppText variant="small" style={{ textAlign: "center" }}>{trialSmallPrint(plan, annual, monthly)}</AppText>
      <Button testID="trial-free" label={TRIAL_FREE} tone="secondary" onPress={leave} />
      <AppText variant="small" style={{ textAlign: 'center' }}>Free includes today’s prayer, Saint of the Day, Bible stories and games for every age, and one child.</AppText>
      <View style={{ flexDirection: 'row', gap: 18, justifyContent: 'center' }}>
        <TextLink label="Terms" onPress={() => void openExternal(TERMS_OF_USE_URL)} />
        <TextLink label="Privacy" onPress={() => void openExternal(PRIVACY_POLICY_URL)} />
      </View>
    </Screen>
  );
}

function PlanCard({ id, title, price, line, badge, plan, onPick }: { id: PlanId; title: string; price: string; line: string; badge?: string; plan: PlanId; onPick: (p: PlanId) => void }) {
  const { palette } = useTheme();
  const selected = plan === id;
  return (
    <Pressable
      testID={'trial-plan-' + id}
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      accessibilityLabel={title + ', ' + line}
      onPress={() => onPick(id)}
      style={{ flex: 1, minHeight: 120, borderRadius: 20, borderWidth: selected ? 3 : 1.5, borderColor: selected ? palette.ink : palette.line, backgroundColor: palette.surface, padding: 14, gap: 6 }}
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
}
