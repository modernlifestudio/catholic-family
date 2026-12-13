import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useMemo } from 'react';
import { Pressable, View } from 'react-native';
import { AgeBar } from '../../components/AgeBar';
import { AppText, Screen } from '../../components/ui';
import { getBibleStory, getPrayer, planSource, resolveCycle, saints } from '../../content/catalog';
import type { AgeBand } from '../../content/types';
import { itemMatchesAge } from '../../logic/age';
import { formatLong, localIso } from '../../logic/dates';
import { activeChild, familyYear } from '../../logic/family';
import { buildDayPlan } from '../../logic/plan';
import { massForDate } from '../../mass/today';
import { useFamily } from '../../state/FamilyContext';
import { useTheme } from '../../theme/ThemeContext';

function greeting(): string {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
}

/** Today's prayer for this age, never one tagged for another age group. */
export function todaysPrayerFor(promptPrayerId: string | null | undefined, band: AgeBand) {
  const prayer = promptPrayerId ? getPrayer(promptPrayerId) : null;
  if (prayer && itemMatchesAge({ ages: prayer.ages }, band, 'age-matched')) return prayer;
  return getPrayer('sign-of-cross');
}

/** Saint of the day with a profile written for this age. */
export function saintOfDayFor(date: string, band: AgeBand) {
  const md = date.slice(5, 10);
  return saints.find((s) => s.feastDate === md && s.profiles[band]?.body) ?? saints.find((s) => s.feastDate === md) ?? null;
}

/** Build 18 Home: one calm welcome, the one-tap age bar, and four big cards. */
export default function HomeScreen() {
  const { family, ageBand } = useFamily();
  const today = localIso();
  const date = family?.previewDate ?? today;
  const cycle = resolveCycle(family ? familyYear(family) : 'auto', date);
  const plan = useMemo(() => buildDayPlan(date, ageBand, planSource(cycle)), [date, ageBand, cycle]);
  const mass = useMemo(() => massForDate(date), [date]);
  if (!family) return null;
  const child = activeChild(family);
  const prayer = todaysPrayerFor(plan.prompt?.traditionalPrayer, ageBand);
  const story = plan.bibleStoryId ? getBibleStory(plan.bibleStoryId) : null;
  const saint = saintOfDayFor(date, ageBand);
  const toddler = ageBand === '2-4';
  return (
    <Screen>
      <View style={{ gap: 4, marginTop: 6 }}>
        <AppText variant="label">{formatLong(date)}</AppText>
        <AppText variant="display">{greeting()}{child && !family.viewBand ? ', ' + child.displayName : ''}</AppText>
      </View>
      <AgeBar />
      <BigCard testID="home-prayer" icon="hands-pray" kicker="Today’s prayer" title={prayer?.title ?? 'Sign of the Cross'} line={toddler ? 'Say it together' : 'Pray together today'} onPress={() => router.push({ pathname: '/prayer/[id]', params: { id: prayer?.id ?? 'sign-of-cross' } })} />
      <BigCard testID="home-story" icon="book-open-page-variant" kicker="Bible story" title={story?.title ?? 'Bible stories'} line={story ? story.readingMinutes + ' min · read or listen' : 'Read together'} onPress={() => (story ? router.push({ pathname: '/story/[id]', params: { id: story.id } }) : router.push('/library/stories'))} />
      <BigCard testID="home-play" icon="puzzle-outline" kicker="Play a game" title={toddler ? 'Picture games' : 'Games and quizzes'} line={toddler ? 'Big pictures, short words' : 'Saints, stories and quizzes'} onPress={() => router.push('/(tabs)/games')} />
      {saint ? (
        <BigCard testID="home-saint" icon="account-heart-outline" kicker="Saint of the day" title={saint.name} line={saint.profiles[ageBand]?.oneLiner ?? saint.role ?? ''} onPress={() => router.push({ pathname: '/saint/[id]', params: { id: saint.id, ofDay: '1' } })} />
      ) : null}
      <Pressable accessibilityRole="button" onPress={() => router.push('/(tabs)/mass')} style={{ paddingVertical: 10 }}>
        <AppText variant="small" style={{ textAlign: 'center', textDecorationLine: 'underline' }}>{(mass.main?.name ?? 'Sunday Mass') + ' · follow the Mass'}</AppText>
      </Pressable>
    </Screen>
  );
}

function BigCard({ icon, kicker, title, line, onPress, testID }: { icon: keyof typeof MaterialCommunityIcons.glyphMap; kicker: string; title: string; line: string; onPress: () => void; testID?: string }) {
  const { palette } = useTheme();
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={kicker + ': ' + title}
      onPress={onPress}
      style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 16, minHeight: 104, backgroundColor: palette.surface, borderRadius: 22, borderWidth: 1, borderColor: palette.line, padding: 18, opacity: pressed ? 0.9 : 1 })}
    >
      <View style={{ width: 56, height: 56, borderRadius: 28, backgroundColor: palette.goldSoft, alignItems: 'center', justifyContent: 'center' }}>
        <MaterialCommunityIcons name={icon} size={30} color={palette.gold} />
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <AppText variant="label">{kicker}</AppText>
        <AppText variant="heading">{title}</AppText>
        {line ? <AppText variant="small" numberOfLines={2}>{line}</AppText> : null}
      </View>
    </Pressable>
  );
}
