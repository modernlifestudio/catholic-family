import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { router } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { View } from 'react-native';
import { AppText, Button, Card, Screen, WordChip } from '../components/ui';
import { MASS_DECODER } from '../features/content';
import { localIso } from '../logic/dates';
import { SANCTUARY_COPY } from '../logic/sanctuary';
import { massSteps } from '../mass/outline';
import { nextStepIndex, previousStepIndex } from '../mass/quiet';
import { listenFor } from '../mass/listen';
import { massForDate } from '../mass/today';
import { afterMassQuestions, headerLine, modeFor, quietActivityFor, REFLECTION_PROMPTS, SEASON_MEANING, stepView } from '../mass/view';
import { loadMassPrefs, saveMassPrefs, type MassPrefs } from '../state/massPrefs';
import { lightCandle } from '../state/sanctuaryStore';
import { useFamily } from '../state/FamilyContext';

const KEEP_AWAKE_TAG = 'mass-mode';

/** Mass mode. Silent: no sound, no vibration, nothing moves on its own. */
export default function MassFollowScreen() {
  const { ageBand, family } = useFamily();
  const today = family?.previewDate ?? localIso();
  const mass = useMemo(() => massForDate(today), [today]);
  const total = useMemo(() => massSteps(mass.day, ageBand).length, [mass, ageBand]);
  const [index, setIndex] = useState(0);
  const [finished, setFinished] = useState(false);
  const [thanked, setThanked] = useState(false);
  const [reflect, setReflect] = useState(false);
  const [prefs, setPrefs] = useState<MassPrefs>({ keepAwake: false });
  const large = prefs.largeText === true || modeFor(ageBand) === 'tracker';
  const toggleLarge = () => {
    const nextPrefs = { ...prefs, largeText: !prefs.largeText };
    setPrefs(nextPrefs);
    void saveMassPrefs(nextPrefs);
  };
  const mode = modeFor(ageBand);
  const step = stepView(mass.day, ageBand, index);
  const listen = useMemo(() => listenFor(mass.date, mass.day.season), [mass]);

  useEffect(() => {
    let on = false;
    void loadMassPrefs().then((loaded) => {
      setPrefs(loaded);
      if (loaded.keepAwake) {
        on = true;
        void activateKeepAwakeAsync(KEEP_AWAKE_TAG).catch(() => undefined);
      }
    });
    return () => {
      if (on) void deactivateKeepAwake(KEEP_AWAKE_TAG).catch(() => undefined);
    };
  }, []);

  if (finished || !step) {
    return (
      <Screen back title="After Mass" kicker={headerLine(mass.main, mass.day.season, mass.cycle)}>
        {thanked ? (
          <AppText variant="heading">{SANCTUARY_COPY.after}</AppText>
        ) : (
          <Button
            label="We were at Mass"
            onPress={() => {
              setThanked(true);
              void lightCandle('mass', today);
            }}
          />
        )}
        <Card>
          <AppText variant="label">On the way home</AppText>
          {afterMassQuestions(ageBand).map((q) => (
            <AppText key={q}>• {q}</AppText>
          ))}
        </Card>
        <Button label="Back" tone="secondary" onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
      </Screen>
    );
  }

  const decoder = step.decoderIds.map((id) => MASS_DECODER.find((d) => d.id === id)).filter((d) => d != null);
  return (
    <Screen
      back
      title="Mass mode"
      kicker={headerLine(mass.main, mass.day.season, mass.cycle)}
      footer={
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <View style={{ flex: 1 }}>
            <Button label="Back" tone="secondary" disabled={index === 0} onPress={() => setIndex(previousStepIndex(index))} />
          </View>
          <View style={{ flex: 2 }}>
            <Button label={index === total - 1 ? 'Mass has ended' : 'Next'} onPress={() => (index === total - 1 ? setFinished(true) : setIndex(nextStepIndex(index, total)))} />
          </View>
        </View>
      }
    >
      {modeFor(ageBand) === 'tracker' ? null : (
        <Button label={prefs.largeText ? 'Standard text' : 'Larger text'} tone="ghost" icon="text-outline" onPress={toggleLarge} />
      )}
      <AppText variant="label">{mode === 'tracker' ? 'What’s happening now' : step.part}</AppText>
      <Card>
        <AppText variant="heading" style={large ? { fontSize: 26, lineHeight: 32 } : undefined}>
          {step.title}
        </AppText>
        <AppText style={large ? { fontSize: 21, lineHeight: 30 } : undefined}>{step.text}</AppText>
        {step.responses.length > 0 ? (
          <View style={{ marginTop: 8, gap: 2 }}>
            {step.responses.map((line) => (
              <AppText key={line} variant={large ? 'body' : 'small'} style={large ? { fontSize: 20, lineHeight: 28 } : undefined}>
                {line}
              </AppText>
            ))}
          </View>
        ) : null}
        {mode === 'order' && index === 0 ? <AppText variant="small">{SEASON_MEANING[mass.day.season]}</AppText> : null}
      </Card>
      {step.part === 'Liturgy of the Word' && step.id !== 'creed' && step.id !== 'faithful' ? (
        <Card>
          <AppText variant="label">Listen for these words</AppText>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 4 }}>
            {listen.words.map((w) => (
              <WordChip key={w} label={w} large={large} />
            ))}
          </View>
          <AppText variant="small" style={{ marginTop: 6 }}>{listen.fromGospel ? 'Today’s Gospel: ' + listen.theme : listen.theme}</AppText>
          {mode !== 'tracker' && listen.readings ? (
            <AppText variant="small">
              {[listen.readings.first, listen.readings.second, listen.readings.gospel].filter(Boolean).join(' · ')}
            </AppText>
          ) : null}
        </Card>
      ) : null}
      {decoder.length > 0 ? (
        <Card>
          <AppText variant="label">Why do we do that?</AppText>
          {decoder.map((item) => (
            <View key={item.id} style={{ marginTop: 6 }}>
              <AppText variant="heading">{item.moment}</AppText>
              <AppText variant="small">{item.why}</AppText>
              <AppText variant="small">
                {[...(item.roots.scripture ?? []), ...(item.roots.ccc ?? []).map((n) => 'CCC ' + n)].join(' · ')}
              </AppText>
            </View>
          ))}
        </Card>
      ) : null}
      {step.showGirm ? <AppText variant="small">General Instruction of the Roman Missal, no. {step.girm}</AppText> : null}
      {step.next ? <AppText variant="small">Next: {step.next}</AppText> : null}
      {quietActivityFor(ageBand) === 'colouring' ? (
        <Button label="Quiet Pages" tone="ghost" onPress={() => router.push({ pathname: '/quiet-pages', params: { mass: '1' } })} />
      ) : (
        <Button label={reflect ? 'Hide quiet reflection' : 'Quiet reflection'} tone="ghost" onPress={() => setReflect(!reflect)} />
      )}
      {reflect ? (
        <Card>
          {REFLECTION_PROMPTS.map((p) => (
            <AppText key={p}>{p}</AppText>
          ))}
        </Card>
      ) : null}
    </Screen>
  );
}
