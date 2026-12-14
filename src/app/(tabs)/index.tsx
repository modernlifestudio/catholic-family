import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';
import { Door } from '../../components/Hub';
import { AppText, Button, Screen } from '../../components/ui';
import { formatLong, localIso } from '../../logic/dates';
import { activeChild } from '../../logic/family';
import { NUDGE_COPY, shouldShowFirstWin, shouldShowNudge } from '../../logic/nudges';
import { FIRST_WIN_COPY, TOMORROW_LABEL, seasonTeaser } from '../../logic/moments';
import { useFamily } from '../../state/FamilyContext';
import { useToday } from '../../state/useToday';
import { useTheme } from '../../theme/ThemeContext';

export { saintOfDayFor, todaysPrayerFor } from '../../state/useToday';

function greeting(): string {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
}

/**
 * Build 19 Entry Hub: a warm greeting, a one-tap "Today's 1-minute prayer", and two clear doors.
 * Nothing else, so a busy parent always knows where to tap.
 */
export default function EntryHub() {
  const { family, isPremium, nudgeSeen, firstWinSeen } = useFamily();
  const { palette } = useTheme();
  const today = useToday();
  const day = localIso();
  const [nudge, setNudge] = useState(false);
  const [firstWin, setFirstWin] = useState(false);
  const [teaserHidden, setTeaserHidden] = useState(false);
  // Build 22: at most one card at a time on the Entry Hub: the season banner, then the first-day card, then the nudge.
  const teaser = family && !teaserHidden ? seasonTeaser(today.date, isPremium) : null;
  const wantsWin = !teaser && family ? shouldShowFirstWin(family.nudges, isPremium, day) : false;
  const wants = !teaser && !wantsWin && family ? shouldShowNudge(family.nudges, isPremium, day) : false;
  useEffect(() => {
    if (wantsWin && !firstWin) {
      setFirstWin(true);
      firstWinSeen();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wantsWin]);
  useEffect(() => {
    if (wants && !nudge) {
      setNudge(true);
      nudgeSeen(day);
    }
    // Shown once per visit; the cap is recorded the moment it appears.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wants]);
  if (!family) return null;
  const child = activeChild(family);
  return (
    <Screen>
      <View style={{ gap: 4, marginTop: 10 }}>
        <AppText variant="label">{formatLong(today.date)}</AppText>
        <AppText variant="display">{greeting()}{family.parentName ? ', ' + family.parentName : ''}</AppText>
      </View>
      <Pressable
        testID="hub-today-prayer"
        accessibilityRole="button"
        accessibilityLabel={'Today’s 1-minute prayer: ' + (today.prayer?.title ?? 'Sign of the Cross')}
        onPress={() => router.push({ pathname: '/prayer/[id]', params: { id: today.prayerId } })}
        style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 14, borderRadius: 22, padding: 16, backgroundColor: palette.ink, opacity: pressed ? 0.92 : 1 })}
      >
        <View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: 'rgba(255,255,255,0.14)', alignItems: 'center', justifyContent: 'center' }}>
          <MaterialCommunityIcons name="hands-pray" size={26} color={palette.selectedInk} />
        </View>
        <View style={{ flex: 1, gap: 2 }}>
          <AppText variant="label" color={palette.selectedInk}>Today’s 1-minute prayer</AppText>
          <AppText variant="heading" color={palette.selectedInk}>{today.prayer?.title ?? 'Sign of the Cross'}</AppText>
        </View>
        <MaterialCommunityIcons name="play-circle" size={34} color={palette.selectedInk} />
      </Pressable>
      <Door testID="hub-kids" tone="kids" icon="star-face" title="Kids Space" line={(child ? child.displayName + ': ' : '') + 'Bible stories, games, prayers and saints'} onPress={() => router.push('/kids')} />
      <Door testID="hub-parents" tone="parents" icon="home-heart" title="Parents Space" line="Family prayer, Sunday Mass, ideas, children and reminders" onPress={() => router.push('/parents')} />
      {!isPremium && (today.tomorrow.saint || today.tomorrow.storyTitle) ? (
        <Pressable
          testID="hub-tomorrow"
          accessibilityRole="button"
          accessibilityLabel={TOMORROW_LABEL + ': ' + [today.tomorrow.saint?.name, today.tomorrow.storyTitle].filter(Boolean).join(' and ') + '. Opens with Premium'}
          onPress={() => router.push('/paywall')}
          style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 18, paddingVertical: 12, paddingHorizontal: 14, minHeight: 56, backgroundColor: pressed ? palette.surfaceAlt : palette.surface, borderWidth: 1, borderColor: palette.line })}
        >
          <MaterialCommunityIcons name="lock-outline" size={22} color={palette.gold} />
          <View style={{ flex: 1, gap: 1 }}>
            <AppText variant="label">{TOMORROW_LABEL}</AppText>
            <AppText variant="small">{[today.tomorrow.saint?.name, today.tomorrow.storyTitle].filter(Boolean).join(' · ')}</AppText>
          </View>
          <AppText variant="small" color={palette.gold} style={{ fontWeight: '700' }}>Read ahead</AppText>
        </Pressable>
      ) : null}
      {teaser ? (
        <View testID="hub-season" style={{ borderRadius: 20, padding: 16, gap: 8, backgroundColor: palette.goldSoft }}>
          <AppText variant="heading">{teaser.title}</AppText>
          <AppText variant="small">{teaser.body}</AppText>
          <View style={{ flexDirection: 'row', gap: 10, flexWrap: 'wrap' }}>
            <View style={{ flex: 1, minWidth: 160 }}><Button label={teaser.action} onPress={() => router.push('/paywall')} /></View>
            <Button label="Not now" tone="ghost" onPress={() => setTeaserHidden(true)} />
          </View>
        </View>
      ) : null}
      {firstWin ? (
        <View testID="hub-first-win" style={{ borderRadius: 20, padding: 16, gap: 8, backgroundColor: palette.surfaceAlt, borderWidth: 1, borderColor: palette.line }}>
          <AppText variant="heading">{FIRST_WIN_COPY.title}</AppText>
          <AppText variant="small">{FIRST_WIN_COPY.body}</AppText>
          <View style={{ flexDirection: 'row', gap: 10, flexWrap: 'wrap' }}>
            <View style={{ flex: 1, minWidth: 160 }}><Button label={FIRST_WIN_COPY.action} onPress={() => { setFirstWin(false); router.push('/paywall'); }} /></View>
            <Button label={FIRST_WIN_COPY.dismiss} tone="ghost" onPress={() => setFirstWin(false)} />
          </View>
        </View>
      ) : null}
      {nudge ? (
        <View testID="hub-nudge" style={{ borderRadius: 20, padding: 16, gap: 8, backgroundColor: palette.surfaceAlt, borderWidth: 1, borderColor: palette.line }}>
          <AppText variant="heading">{NUDGE_COPY.title}</AppText>
          <AppText variant="small">{NUDGE_COPY.body}</AppText>
          <View style={{ flexDirection: 'row', gap: 10, flexWrap: 'wrap' }}>
            <View style={{ flex: 1, minWidth: 160 }}><Button label={NUDGE_COPY.action} onPress={() => { setNudge(false); router.push('/paywall'); }} /></View>
            <Button label={NUDGE_COPY.dismiss} tone="ghost" onPress={() => setNudge(false)} />
          </View>
        </View>
      ) : null}
    </Screen>
  );
}
