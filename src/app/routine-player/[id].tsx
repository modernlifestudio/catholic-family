import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { ListenButton } from '../../components/Listen';
import { AppText, Button, Card, Chip, EmptyState, Screen, TextLink } from '../../components/ui';
import { getPrayer } from '../../content/catalog';
import { FAMILY_ROUTINES, routineById } from '../../features/familyRoutines';

/** Plays a family routine one step at a time: morning, mealtime or bedtime. */
export default function RoutinePlayer() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [routineId, setRoutineId] = useState(id ?? 'morning');
  const routine = routineById(routineId);
  const [index, setIndex] = useState(0);
  if (!routine) {
    return (
      <Screen back title="Family prayer">
        <EmptyState title="Not found" body="This routine is not in the app." />
      </Screen>
    );
  }
  const step = routine.steps[Math.min(index, routine.steps.length - 1)];
  const prayer = step.prayerId ? getPrayer(step.prayerId) : null;
  const text = prayer?.text ?? step.text ?? '';
  const last = index >= routine.steps.length - 1;
  return (
    <Screen back title={routine.title} kicker={routine.when}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {FAMILY_ROUTINES.map((r) => (
          <Chip key={r.id} label={r.title.replace(' prayer', '')} selected={r.id === routine.id} onPress={() => { setRoutineId(r.id); setIndex(0); }} />
        ))}
      </View>
      <Card>
        <AppText variant="label">Step {index + 1} of {routine.steps.length}</AppText>
        <AppText variant="heading">{step.title}</AppText>
        <AppText>{text}</AppText>
        <ListenButton id={'routine-' + routine.id + '-' + index} text={step.title + '. ' + text} />
      </Card>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <View style={{ flex: 1 }}><Button label="Back" tone="secondary" icon="chevron-back" disabled={index === 0} onPress={() => setIndex(Math.max(0, index - 1))} /></View>
        <View style={{ flex: 2 }}>
          <Button label={last ? 'Amen. Finish' : 'Next'} icon={last ? 'checkmark' : 'chevron-forward'} onPress={() => (last ? router.back() : setIndex(index + 1))} />
        </View>
      </View>
      <TextLink label="Choose our own routine prayers" onPress={() => router.push('/routines')} />
    </Screen>
  );
}
