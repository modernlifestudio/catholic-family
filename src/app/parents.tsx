import { router } from 'expo-router';
import { View } from 'react-native';
import { ParentCard } from '../components/Hub';
import { AppText, Screen } from '../components/ui';
import { useParentGate } from '../features/ParentGate';
import { useFamily } from '../state/FamilyContext';
import { useToday } from '../state/useToday';
import { zeroPrepFor } from '../features/logic';
import { localIso } from '../logic/dates';
import { previewBannerText } from '../logic/conversion';
import { Banner } from '../components/ui';
import { nextMonday, weekAheadDue } from '../logic/moments';

/** Build 19 Parents Space: calm, structured, one card per job. */
export default function ParentsSpace() {
  const { family, isPremium, storePremium, preview } = useFamily();
  const { requireParent } = useParentGate();
  const today = useToday();
  if (!family) return null;
  const gated = async (href: string) => {
    if (await requireParent()) router.push(href as never);
  };
  const sunday = today.mass.main?.name ?? 'Sunday Mass';
  const inSeason = !!zeroPrepFor(family.previewDate ?? localIso());
  return (
    <Screen back title="Parents Space" kicker="For grown-ups">
      {!storePremium && previewBannerText(preview, family.previewDate ?? localIso()) ? (
        <View testID="parents-preview-banner"><Banner tone="gold" text={previewBannerText(preview, family.previewDate ?? localIso()) as string} /></View>
      ) : null}
      <ParentCard testID="parents-prayer" icon="hands-pray" title="Today’s family prayer" line={today.prayer?.title ?? 'Sign of the Cross'} onPress={() => router.push({ pathname: '/prayer/[id]', params: { id: today.prayerId } })} />
      {weekAheadDue(family.previewDate ?? localIso(), isPremium) ? (
        <ParentCard testID="parents-week-ahead" icon="calendar-week" title="Plan next week" line="Monday’s plan, the next Sunday’s Mass and the week ahead" badge="Premium" onPress={() => router.push({ pathname: '/plan', params: { date: nextMonday(family.previewDate ?? localIso()) } })} />
      ) : null}
      <ParentCard testID="parents-today" icon="calendar-today" title="Today’s family plan" line="A prayer, a story and one small action" onPress={() => router.push('/plan')} />
      <ParentCard testID="parents-mass" icon="church" title="Sunday Mass" line={sunday + ' · follow along quietly'} onPress={() => router.push('/(tabs)/mass')} />
      <ParentCard testID="parents-calendar" icon="calendar-month-outline" title="Liturgical calendar" line="Seasons, feasts and saints through the year" onPress={() => router.push('/calendar')} />
      <ParentCard testID="parents-guide" icon="lightbulb-on-outline" title="Family guide" line="Bedtime, dinner-table and car-journey ideas" onPress={() => router.push('/parent')} />
      <ParentCard testID="parents-prayer-book" icon="book-cross" title="Prayer Book" line="Every family prayer, with one search" onPress={() => router.push('/(tabs)/prayers')} />
      <ParentCard testID="parents-faith-plan" icon="map-marker-path" title="Family faith plan" line="A short faith plan for your family, step by step" badge={isPremium ? undefined : 'Premium'} onPress={() => router.push('/faith-plan')} />
      {inSeason ? <ParentCard testID="parents-advent-lent" icon="candle" title="Advent and Lent at the table" line="Five minutes a day, no crafts or printing" onPress={() => router.push('/advent-lent')} /> : null}
      <ParentCard testID="parents-kids" icon="star-face" title="Kids Space" line="Every child’s stories, games, colouring and Mass guide" onPress={() => router.push('/kids')} />
      <View style={{ height: 4 }} />
      <AppText variant="label">Settings</AppText>
      <ParentCard testID="parents-children" icon="account-child-outline" title="Manage children" line={family.children.map((c) => c.displayName).join(', ') || 'Add your children'} onPress={() => void gated('/family')} />
      <ParentCard testID="parents-notifications" icon="bell-outline" title="Reminders" line={family.notificationsEnabled ? 'On · gentle and optional' : 'Off · choose a time to pray'} onPress={() => router.push('/notifications')} />
      <ParentCard testID="parents-subscription" icon="star-outline" title="Premium" line={isPremium ? 'Everything is open' : 'See what is free and what Premium adds'} badge={isPremium ? undefined : '7 days free'} onPress={() => router.push('/paywall')} />
      <ParentCard testID="parents-more" icon="dots-horizontal" title="More" line="Family life, resources, settings and privacy" onPress={() => router.push('/(tabs)/more')} />
    </Screen>
  );
}
