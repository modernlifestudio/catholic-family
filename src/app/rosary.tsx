import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { View } from 'react-native';
import { ListenButton } from '../components/Listen';
import { AppText, Button, Card, Chip, Screen, TextLink } from '../components/ui';
import { ROSARY_SETS, ROSARY_SHORT_NOTE, ROSARY_STEPS, mysterySet } from '../features/rosary';
import { localIso } from '../logic/dates';
import { mysteryForDate, nextBead, previousBead, type BeadPosition, type MysterySetId } from '../logic/uxWave2';
import { useFamily } from '../state/FamilyContext';
import { useTheme } from '../theme/ThemeContext';
import { touch } from '../theme/tokens';

/** Family Rosary companion: the day's mysteries, a calm bead tracker, and a reflection per decade. */
export default function RosaryScreen() {
  const { family } = useFamily();
  const { palette, kid } = useTheme();
  const today = family?.previewDate ?? localIso();
  const suggested = useMemo(() => mysteryForDate(today), [today]);
  const [setId, setSetId] = useState<MysterySetId>(suggested);
  const [pos, setPos] = useState<BeadPosition>({ decade: 0, bead: 0 });
  const [finished, setFinished] = useState(false);
  const [showHow, setShowHow] = useState(false);
  const set = mysterySet(setId);
  const decade = set.decades[pos.decade];
  const reflection = kid ? decade.young : decade.older;
  const choose = (id: MysterySetId) => {
    setSetId(id);
    setPos({ decade: 0, bead: 0 });
    setFinished(false);
  };
  const advance = () => {
    const next = nextBead(pos);
    if (next === 'done') setFinished(true);
    else setPos(next);
  };
  const size = kid ? 22 : 18;
  return (
    <Screen back title="Family Rosary" kicker={set.title + ' · ' + set.days}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {ROSARY_SETS.map((s) => (
          <Chip key={s.id} label={s.title.replace(' Mysteries', '') + (s.id === suggested ? ' · today' : '')} selected={s.id === setId} onPress={() => choose(s.id)} />
        ))}
      </View>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {set.decades.map((d, i) => (
          <View key={d.title} style={{ flex: 1, minWidth: 48 }}>
            <Chip block testID={'rosary-decade-' + (i + 1)} label={String(i + 1)} selected={i === pos.decade} onPress={() => { setPos({ decade: i, bead: 0 }); setFinished(false); }} />
          </View>
        ))}
      </View>
      <Card>
        <AppText variant="label">Decade {pos.decade + 1} of 5</AppText>
        <AppText variant="heading">{decade.title}</AppText>
        <AppText variant="small">From Scripture ({decade.ref}): {decade.verse}</AppText>
        <AppText>{reflection}</AppText>
        <AppText variant="small">Fruit of the mystery: {decade.fruit}</AppText>
        <ListenButton id={'rosary-' + set.id + '-' + pos.decade} text={decade.title + '. ' + decade.verse + ' ' + reflection} />
      </Card>
      <Card accessibilityLabel={'Hail Mary ' + (pos.bead + 1) + ' of 10'}>
        <AppText variant="label">Hail Mary {pos.bead + 1} of 10</AppText>
        <View accessible={false} style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8 }}>
          {Array.from({ length: 10 }, (_, i) => (
            <View
              key={i}
              style={{ width: size, height: size, borderRadius: size / 2, borderWidth: 1, borderColor: palette.accent, backgroundColor: i <= pos.bead ? palette.accent : 'transparent' }}
            />
          ))}
        </View>
        {finished ? <AppText>All five decades prayed. Finish with the Hail, Holy Queen and the Sign of the Cross.</AppText> : null}
      </Card>
      <View style={{ flexDirection: 'row', gap: 10, minHeight: touch.kid }}>
        <View style={{ flex: 1 }}><Button label="Back" tone="secondary" icon="chevron-back" onPress={() => { setFinished(false); setPos(previousBead(pos)); }} /></View>
        <View style={{ flex: 2 }}><Button label={pos.bead === 9 ? 'Glory Be, next decade' : 'Next bead'} icon="ellipse-outline" onPress={advance} /></View>
      </View>
      <AppText variant="small">{ROSARY_SHORT_NOTE}</AppText>
      <TextLink label={showHow ? 'Hide how to pray the Rosary' : 'How to pray the Rosary'} accessibilityRole="button" onPress={() => setShowHow(!showHow)} />
      {showHow ? (
        <Card>
          {ROSARY_STEPS.map((step, i) => (
            <AppText key={i}>{i + 1}. {step}</AppText>
          ))}
          <TextLink label="Open the Hail Mary" onPress={() => router.push({ pathname: '/prayer/[id]', params: { id: 'hail-mary' } })} />
        </Card>
      ) : null}
    </Screen>
  );
}
