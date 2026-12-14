import { router } from 'expo-router';
import { ParentAgeMenu } from '../../components/AgeBar';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, Switch, View } from 'react-native';
import { AppText, Button, Card, ListGroup, ListRow, Screen, WordChip } from '../../components/ui';
import { AGE_LABELS } from '../../logic/age';
import { formatLong, localIso } from '../../logic/dates';
import { listenFor } from '../../mass/listen';
import { massForDate } from '../../mass/today';
import { COLOUR_HEX, modeFor, rubricNotes, SEASON_MEANING, SEASON_NAMES } from '../../mass/view';
import { loadMassPrefs, saveMassPrefs } from '../../state/massPrefs';
import { useFamily } from '../../state/FamilyContext';

/** Mass Follower: follow the Mass, quietly. */
export default function MassTab() {
  const { family, ageBand } = useFamily();
  const today = family?.previewDate ?? localIso();
  const mass = useMemo(() => massForDate(today), [today]);
  const [keepAwake, setKeepAwake] = useState(false);
  useEffect(() => {
    void loadMassPrefs().then((p) => setKeepAwake(p.keepAwake));
  }, []);
  const mode = modeFor(ageBand);
  const listen = useMemo(() => listenFor(mass.date, mass.day.season), [mass]);
  const colour = mass.main?.colour ?? 'green';
  return (
    <Screen back title="Mass Follower" kicker="Follow the Mass, quietly">
      <ParentAgeMenu />
      <Card>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <View
            accessibilityLabel={'Liturgical colour ' + colour}
            style={{ width: 18, height: 56, borderRadius: 9, backgroundColor: COLOUR_HEX[colour] ?? COLOUR_HEX.green }}
          />
          <View style={{ flex: 1 }}>
            <AppText variant="label">{mass.date === today ? 'Mass today' : 'Mass this Sunday'} · {formatLong(mass.date)}</AppText>
            <AppText variant="heading">{mass.main?.name ?? 'Sunday'}</AppText>
            <AppText variant="small">
              {SEASON_NAMES[mass.day.season]} · Year {mass.cycle} · {colour}
            </AppText>
          </View>
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 }}>
          {rubricNotes(mass.day).map((note) => (
            <AppText key={note.label} variant="small" style={{ opacity: note.on ? 1 : 0.7 }}>
              {note.on ? '● ' : '○ '}
              {note.label}
            </AppText>
          ))}
        </View>
      </Card>
      <Card>
        <AppText variant="label">Listen for at Mass</AppText>
        <AppText variant="heading">{listen.theme}</AppText>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 4 }}>
          {listen.words.map((w) => (
            <WordChip key={w} label={w} />
          ))}
        </View>
        {listen.readings ? (
          <AppText variant="small" style={{ marginTop: 6 }}>
            First reading {listen.readings.first}{listen.readings.second ? ' · Second reading ' + listen.readings.second : ''} · Gospel {listen.readings.gospel}
          </AppText>
        ) : null}
      </Card>
      <Button label="Start Mass mode" icon="book-outline" onPress={() => router.push('/mass-follow')} />
      <ListGroup title="Get ready">
        <ListRow icon="chatbubbles-outline" title="Sunday prep" body="What to listen for, and talk for the drive home" onPress={() => router.push('/sunday-prep')} />
        {mode === 'full' ? null : <ListRow icon="eye-outline" title="I Spy at Mass" body="A silent picture checklist" onPress={() => router.push('/i-spy-mass')} />}
      </ListGroup>
      <AppText variant="small">
        Set for {AGE_LABELS[ageBand]}.{' '}
        {mode === 'tracker'
          ? 'A calm picture of what is happening now and next, with Quiet Pages for colouring.'
          : mode === 'order'
            ? 'The order of Mass, what the season means, and the responses.'
            : 'The full responses, why we do each part, and notes from the Church’s instructions for Mass.'}
      </AppText>
      {mode !== 'full' ? <AppText variant="small">{SEASON_MEANING[mass.day.season]}</AppText> : null}
      <Pressable
        accessibilityRole="switch"
        accessibilityState={{ checked: keepAwake }}
        accessibilityLabel="Keep screen awake in Mass"
        onPress={() => {
          setKeepAwake(!keepAwake);
          void saveMassPrefs({ keepAwake: !keepAwake });
        }}
        style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 48 }}
      >
        <View style={{ flex: 1 }}>
          <AppText variant="heading">Keep screen awake in Mass</AppText>
          <AppText variant="small">So you do not have to keep unlocking the phone.</AppText>
        </View>
        <Switch
          accessibilityLabel="Keep screen awake in Mass"
          value={keepAwake}
          onValueChange={(value) => {
            setKeepAwake(value);
            void saveMassPrefs({ keepAwake: value });
          }}
        />
      </Pressable>
      {mode === 'tracker' ? (
        <Card onPress={() => router.push({ pathname: '/quiet-pages', params: { mass: '1' } })}>
          <AppText variant="heading">Quiet Pages</AppText>
          <AppText variant="small">Silent colouring for church</AppText>
        </Card>
      ) : null}
      {mode === 'full' ? (
        <Card onPress={() => router.push('/decoder')}>
          <AppText variant="heading">Why do we do that?</AppText>
          <AppText variant="small">Every part of the Mass explained</AppText>
        </Card>
      ) : null}
      <Card onPress={() => router.push('/holy-days')}>
        <AppText variant="heading">Holy Days and the Church calendar</AppText>
      </Card>
    </Screen>
  );
}
