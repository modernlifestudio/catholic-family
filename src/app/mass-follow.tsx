import { useMemo, useState } from 'react';
import { View } from 'react-native';
import { AppText, Button, Card, Screen } from '../components/ui';
import { localIso } from '../logic/dates';
import { massSteps } from '../mass/outline';
import { nextStepIndex, previousStepIndex } from '../mass/quiet';
import { massForDate } from '../mass/today';
import { useFamily } from '../state/FamilyContext';

const SEASON_NAMES = { advent: 'Advent', christmas: 'Christmas', lent: 'Lent', triduum: 'Easter Triduum', easter: 'Easter', ordinary: 'Ordinary Time' } as const;

/** Follow along at Mass, one step at a time. Silent: no sound, no vibration, nothing moves on its own. */
export default function MassFollowScreen() {
  const { ageBand, family } = useFamily();
  const today = family?.previewDate ?? localIso();
  const mass = useMemo(() => massForDate(today), [today]);
  const steps = useMemo(() => massSteps(mass.day, ageBand), [mass, ageBand]);
  const [index, setIndex] = useState(0);
  const step = steps[index];
  return (
    <Screen back title="Follow the Mass" kicker={(mass.main?.name ?? 'Sunday') + ' · ' + SEASON_NAMES[mass.day.season] + ' · Year ' + mass.cycle}>
      <AppText variant="small">{step.part}</AppText>
      <Card>
        <AppText variant="heading">{step.title}</AppText>
        <AppText>{step.text}</AppText>
        {step.girm ? <AppText variant="small">GIRM {step.girm}</AppText> : null}
      </Card>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <View style={{ flex: 1 }}>
          <Button label="Back" tone="secondary" onPress={() => setIndex(previousStepIndex(index))} />
        </View>
        <View style={{ flex: 1 }}>
          <Button label={index === steps.length - 1 ? 'Done' : 'Next'} onPress={() => setIndex(nextStepIndex(index, steps.length))} />
        </View>
      </View>
      <AppText variant="small">
        Step {index + 1} of {steps.length}
      </AppText>
    </Screen>
  );
}
