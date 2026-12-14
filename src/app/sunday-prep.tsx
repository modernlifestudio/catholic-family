import { useMemo } from 'react';
import { ParentAgeMenu } from '../components/AgeBar';
import { View } from 'react-native';
import { ListenButton } from '../components/Listen';
import { AppText, Card, Screen, WordChip } from '../components/ui';
import { sundayPrep } from '../features/sundayPrep';
import { AGE_LABELS } from '../logic/age';
import { addDays, formatLong, localIso, weekdayIndex } from '../logic/dates';
import { listenFor } from '../mass/listen';
import { massForDate } from '../mass/today';
import { useFamily } from '../state/FamilyContext';

/** Sunday Readings family prep: what to listen for, and talk for the drive home. */
export default function SundayPrepScreen() {
  const { family, ageBand } = useFamily();
  const today = family?.previewDate ?? localIso();
  const sunday = useMemo(() => {
    const w = weekdayIndex(today);
    return w === 0 ? today : addDays(today, 7 - w);
  }, [today]);
  const mass = useMemo(() => massForDate(sunday), [sunday]);
  const cue = useMemo(() => listenFor(mass.date, mass.day.season), [mass]);
  const prep = sundayPrep({ theme: cue.theme, words: cue.words, gospel: cue.readings?.gospel ?? null, season: mass.day.season }, ageBand);
  return (
    <Screen back title="Sunday prep" kicker={formatLong(mass.date) + ' · ' + AGE_LABELS[ageBand]}>
      <ParentAgeMenu />
      <Card>
        <AppText variant="label">Before Mass</AppText>
        <AppText variant="heading">{mass.main?.name ?? 'This Sunday'}</AppText>
        <AppText>{prep.before}</AppText>
        <ListenButton id={'sunday-prep-' + mass.date} text={prep.before} />
      </Card>
      <Card>
        <AppText variant="label">Listen for</AppText>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {prep.listenFor.map((w) => (
            <WordChip key={w} label={w} large />
          ))}
        </View>
      </Card>
      <Card>
        <AppText variant="label">Talk on the way home</AppText>
        {prep.drive.map((q, i) => (
          <AppText key={i}>{i + 1}. {q}</AppText>
        ))}
      </Card>
      <Card>
        <AppText variant="label">The season</AppText>
        <AppText>{prep.season}</AppText>
      </Card>
    </Screen>
  );
}
