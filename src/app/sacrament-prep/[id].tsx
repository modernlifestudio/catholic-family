import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { ListenButton } from '../../components/Listen';
import { AppText, Card, Chip, EmptyState, Screen } from '../../components/ui';
import { sacramentPathById } from '../../features/sacramentPaths';

/** One sacrament path, one step at a time. */
export default function SacramentPathScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const path = id ? sacramentPathById(id) : null;
  const [index, setIndex] = useState(0);
  if (!path) {
    return (
      <Screen back title="Sacrament preparation">
        <EmptyState title="Not found" body="This path is not in the app." />
      </Screen>
    );
  }
  const step = path.steps[index];
  return (
    <Screen back title={path.title} kicker={'Step ' + (index + 1) + ' of ' + path.steps.length}>
      <AppText variant="small">{path.intro}</AppText>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {path.steps.map((s, i) => (
          <Chip key={s.title} label={String(i + 1)} selected={i === index} onPress={() => setIndex(i)} />
        ))}
      </View>
      <Card>
        <AppText variant="heading">{step.title}</AppText>
        <AppText>{step.lesson}</AppText>
        <AppText variant="small">Scripture: {step.scripture.join('; ')} · Catechism {step.ccc.join(', ')}</AppText>
        <ListenButton id={'sacrament-' + path.id + '-' + index} text={step.title + '. ' + step.lesson} />
      </Card>
      <Card>
        <AppText variant="label">At home this week</AppText>
        <AppText>{step.practice}</AppText>
      </Card>
      <Card>
        <AppText variant="label">Talk together</AppText>
        {step.talk.map((q) => (
          <AppText key={q}>• {q}</AppText>
        ))}
      </Card>
    </Screen>
  );
}
