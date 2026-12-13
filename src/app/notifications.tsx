import { useEffect, useState } from 'react';
import { Pressable, Switch, View } from 'react-native';
import { AppText, Banner, Card, Screen } from '../components/ui';
import { askPermission, syncReminders } from '../logic/notify';
import { DEFAULT_REMINDERS, formatTime, stepTime, type ReminderPrefs, type ReminderTime } from '../logic/reminders';
import { useFamily } from '../state/FamilyContext';
import { useTheme } from '../theme/ThemeContext';

type TimedKey = 'morning' | 'evening' | 'sundayPrep' | 'feasts';
const ROWS: { key: TimedKey; title: string; body: string }[] = [
  { key: 'morning', title: 'Morning family prayer', body: 'Every day, a one-minute prayer to start the day.' },
  { key: 'evening', title: 'Evening family prayer', body: 'Every day, a short prayer before bed.' },
  { key: 'sundayPrep', title: 'Sunday Mass prep', body: 'Saturdays, with tomorrow’s Gospel in two minutes.' },
  { key: 'feasts', title: 'Feast days', body: 'The evening before a great feast of the Church.' },
];

/** Build 19: opt-in reminders with an exact time for each. Nothing is on until a parent turns it on. */
export default function NotificationsScreen() {
  const { family, isPremium, setReminders } = useFamily();
  const { palette } = useTheme();
  const [denied, setDenied] = useState(false);
  const prefs: ReminderPrefs = { ...DEFAULT_REMINDERS, ...(family?.reminders ?? {}) };
  useEffect(() => {
    void syncReminders(prefs, isPremium);
    // Re-plan whenever the choices or Premium change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(prefs), isPremium]);
  if (!family) return null;
  const save = (next: ReminderPrefs) => setReminders(next);
  const toggle = async (key: TimedKey | 'premiumTips', on: boolean) => {
    if (on) {
      const ok = await askPermission();
      setDenied(!ok);
    }
    save({ ...prefs, [key]: { ...prefs[key], on } } as ReminderPrefs);
  };
  const shift = (key: TimedKey, minutes: number) => save({ ...prefs, [key]: { ...prefs[key], time: stepTime(prefs[key].time, minutes) } });
  return (
    <Screen back title="Reminders" kicker="Gentle and optional">
      <AppText>Choose the moments that suit your family. Reminders are for parents, never aimed at children, and you can turn them off at any time.</AppText>
      {denied ? <Banner tone="gold" text="Notifications are off for Catholic Family in your iPhone Settings. Turn them on there to receive reminders." /> : null}
      {ROWS.map((row) => (
        <Card key={row.key}>
          <Pressable accessibilityRole="switch" accessibilityState={{ checked: prefs[row.key].on }} accessibilityLabel={row.title} onPress={() => void toggle(row.key, !prefs[row.key].on)} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 48 }}>
            <View style={{ flex: 1, gap: 2 }}>
              <AppText variant="heading">{row.title}</AppText>
              <AppText variant="small">{row.body}</AppText>
            </View>
            <Switch testID={'reminder-' + row.key} accessibilityLabel={row.title} value={prefs[row.key].on} onValueChange={(v) => void toggle(row.key, v)} trackColor={{ true: palette.sage, false: palette.line }} />
          </Pressable>
          {prefs[row.key].on ? <TimePicker testID={'reminder-time-' + row.key} time={prefs[row.key].time} onStep={(m) => shift(row.key, m)} /> : null}
        </Card>
      ))}
      <Card>
        <Pressable accessibilityRole="switch" accessibilityState={{ checked: prefs.premiumTips.on }} accessibilityLabel="Premium tips" onPress={() => void toggle('premiumTips', !prefs.premiumTips.on)} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 48 }}>
          <View style={{ flex: 1, gap: 2 }}>
            <AppText variant="heading">Premium tips</AppText>
            <AppText variant="small">At most one note as Advent begins and one as Lent begins, about the 7-day free trial. Never sent once you have Premium.</AppText>
          </View>
          <Switch testID="reminder-premiumTips" accessibilityLabel="Premium tips" value={prefs.premiumTips.on} onValueChange={(v) => void toggle('premiumTips', v)} trackColor={{ true: palette.sage, false: palette.line }} />
        </Pressable>
      </Card>
      <AppText variant="small">Catholic Family only sends reminders you have chosen here. No marketing messages are sent without your say-so.</AppText>
    </Screen>
  );
}

function TimePicker({ time, onStep, testID }: { time: ReminderTime; onStep: (minutes: number) => void; testID?: string }) {
  const { palette } = useTheme();
  const Step = ({ label, minutes, a11y }: { label: string; minutes: number; a11y: string }) => (
    <Pressable accessibilityRole="button" accessibilityLabel={a11y} onPress={() => onStep(minutes)} style={({ pressed }) => ({ minWidth: 46, minHeight: 44, paddingHorizontal: 6, borderRadius: 22, borderWidth: 1, borderColor: palette.line, alignItems: 'center', justifyContent: 'center', backgroundColor: pressed ? palette.surfaceAlt : palette.surface })}>
      <AppText style={{ fontWeight: '700' }}>{label}</AppText>
    </Pressable>
  );
  return (
    <View testID={testID} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 8, gap: 4 }}>
      <Step label="−1h" minutes={-60} a11y="One hour earlier" />
      <Step label="−5" minutes={-5} a11y="Five minutes earlier" />
      <AppText variant="title" accessibilityRole="text">{formatTime(time)}</AppText>
      <Step label="+5" minutes={5} a11y="Five minutes later" />
      <Step label="+1h" minutes={60} a11y="One hour later" />
    </View>
  );
}
