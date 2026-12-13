import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';
import { Door } from '../../components/Hub';
import { AppText, Button, Screen } from '../../components/ui';
import { formatLong, localIso } from '../../logic/dates';
import { activeChild } from '../../logic/family';
import { NUDGE_COPY, shouldShowNudge } from '../../logic/nudges';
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
  const { family, isPremium, nudgeSeen } = useFamily();
  const { palette } = useTheme();
  const today = useToday();
  const day = localIso();
  const [nudge, setNudge] = useState(false);
  const wants = family ? shouldShowNudge(family.nudges, isPremium, day) : false;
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
      {nudge ? (
        <View testID="hub-nudge" style={{ borderRadius: 20, padding: 16, gap: 8, backgroundColor: palette.surfaceAlt, borderWidth: 1, borderColor: palette.line }}>
          <AppText variant="heading">{NUDGE_COPY.title}</AppText>
          <AppText variant="small">{NUDGE_COPY.body}</AppText>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <View style={{ flex: 1 }}><Button label={NUDGE_COPY.action} onPress={() => { setNudge(false); router.push('/paywall'); }} /></View>
            <Button label={NUDGE_COPY.dismiss} tone="ghost" onPress={() => setNudge(false)} />
          </View>
        </View>
      ) : null}
    </Screen>
  );
}
