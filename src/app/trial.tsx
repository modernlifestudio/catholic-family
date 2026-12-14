import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Redirect, router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Image, Pressable, View } from 'react-native';
import { AppText, Banner, Button, Screen, TextLink } from '../components/ui';
import { PRIVACY_POLICY_URL, TERMS_OF_USE_URL } from '../config/offers';
import { SUBSCRIPTION, priceLine } from '../config/subscription';
import { openExternal } from '../logic/deviceActions';
import { activeChild, premiumActive } from '../logic/family';
import { useStorePrices } from '../logic/storePrices';
import { useParentGate } from '../features/ParentGate';
import { useFamily } from '../state/FamilyContext';
import { useTheme } from '../theme/ThemeContext';
import { useWindowDimensions } from 'react-native';
import { SAVE_BADGE, trialCta, trialPlanLine, trialSmallPrint, type PlanId } from '../logic/conversion';
import { beginPreview, noteFirstOpen } from '../state/conversionStore';

/** Set the moment a new family is created, so the first open shows this screen once (cleared on leaving it). */
let firstOpen = false;
export function markFirstOpen(): void { firstOpen = true; }
export function isFirstOpen(): boolean { return firstOpen; }
function leave(): void { firstOpen = false; void beginPreview(); router.replace('/(tabs)'); }

type Icon = keyof typeof MaterialCommunityIcons.glyphMap;

/**
 * Build 22: what Premium adds, shown once on first open, written for one child (most families),
 * with the child's name when we have it. "More children" is a quiet line on the Premium page, never here.
 */
export type TrialPro = { icon: Icon; title: string; short: string };
export function trialPros(name?: string | null): TrialPro[] {
  const who = name && name.trim() ? name.trim() : null;
  const whose = who ? who + '’s' : 'your child’s';
  return [
    { icon: 'church', title: 'Every Sunday’s Mass, explained for ' + whose + ' age', short: 'Sunday Mass for ' + whose + ' age' },
    { icon: 'calendar-month-outline', title: 'A plan for every day of the Church year', short: 'Every day of the Church year' },
    { icon: 'book-open-page-variant', title: 'All 156 Bible stories and 436 saints', short: '156 stories, 436 saints' },
    { icon: 'puzzle', title: 'Every game, quiz and colouring page', short: 'Every game and quiz' },
    { icon: 'sprout', title: 'Grows with ' + (who ?? 'your child') + ', from 2 to 18', short: 'Grows with ' + (who ?? 'your child') + ', 2 to 18' },
    { icon: 'check-decagram', title: 'Cancel any time, no extra purchases', short: 'Cancel any time' },
  ];
}
export const TRIAL_PROS: TrialPro[] = trialPros(null);
/** Build 22: the honest free line (matches src/logic/premium.ts). */
export const TRIAL_FREE_LINE = 'Free always includes today’s prayer, saint, story and game, this Sunday’s Mass, all 28 core prayers and one child.';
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
  const { height } = useWindowDimensions();
  const compact = height < 720;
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
  const pros = trialPros(activeChild(family)?.displayName);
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
      <View style={{ alignItems: 'center', gap: compact ? 2 : 6 }}>
        {compact ? null : <Image source={require('../../assets/icon.png')} style={{ width: 52, height: 52, borderRadius: 12 }} accessibilityLabel="Catholic Family" />}
        <AppText variant="label">Welcome to Catholic Family</AppText>
        <AppText variant="title" style={{ textAlign: 'center' }}>Try everything free for 7 days</AppText>
      </View>
      {note ? <Banner tone="gold" text={note} /> : null}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', rowGap: compact ? 6 : 8, columnGap: 10 }} testID="trial-pros">
        {pros.map((pro) => (
          <View key={pro.icon} accessibilityLabel={pro.title} style={{ width: '48%', flexGrow: 1, flexDirection: 'row', gap: 8, alignItems: 'center', minHeight: 34 }}>
            <View style={{ width: 30, height: 30, borderRadius: 15, backgroundColor: palette.goldSoft, alignItems: 'center', justifyContent: 'center' }}>
              <MaterialCommunityIcons name={pro.icon} size={17} color={palette.gold} />
            </View>
            <AppText variant="small" style={{ flex: 1, fontWeight: '700', lineHeight: 18 }}>{pro.short}</AppText>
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
      <View testID="trial-free-line"><AppText variant="small" style={{ textAlign: 'center' }}>{TRIAL_FREE_LINE}</AppText></View>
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
  const { height } = useWindowDimensions();
  const compact = height < 720;
  return (
    <Pressable
      testID={'trial-plan-' + id}
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      accessibilityLabel={title + ', ' + line}
      onPress={() => onPick(id)}
      style={{ flex: 1, minHeight: compact ? 104 : 112, borderRadius: 20, borderWidth: selected ? 3 : 1.5, borderColor: selected ? palette.ink : palette.line, backgroundColor: palette.surface, padding: compact ? 10 : 12, gap: 4 }}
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
