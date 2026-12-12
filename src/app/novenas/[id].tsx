import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { ListenButton } from '../../components/Listen';
import { AppText, Button, Card, CheckRow, Chip, EmptyState, Screen } from '../../components/ui';
import { novenaById } from '../../features/novenas';
import { novenaLine, novenaNextDay } from '../../logic/uxWave2';
import { useNovenaProgress } from '../../state/wave2Store';

/** Novena player: one day at a time, with a gentle "we prayed this day" check. */
export default function NovenaPlayer() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const novena = id ? novenaById(id) : null;
  const { progress, toggle, restart } = useNovenaProgress();
  const [picked, setPicked] = useState<number | null>(null);
  if (!novena) {
    return (
      <Screen back title="Novenas">
        <EmptyState title="Not found" body="This novena is not in the app." />
      </Screen>
    );
  }
  const done = progress[novena.id] ?? [];
  const dayNumber = picked ?? novenaNextDay(progress, novena.id) ?? 9;
  const day = novena.days[dayNumber - 1];
  const spoken = 'Day ' + day.day + '. ' + day.title + '. ' + day.verse + ' ' + day.reflection + ' ' + day.intention + ' ' + day.prayer;
  return (
    <Screen back title={novena.title} kicker={novenaLine(progress, novena.id)}>
      <AppText variant="small">{novena.about}</AppText>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {novena.days.map((d) => (
          <Chip key={d.day} label={(done.includes(d.day) ? '✓ ' : '') + 'Day ' + d.day} selected={d.day === dayNumber} onPress={() => setPicked(d.day)} />
        ))}
      </View>
      <Card>
        <AppText variant="label">Day {day.day} of 9</AppText>
        <AppText variant="heading">{day.title}</AppText>
        <AppText variant="small">From Scripture ({day.ref}): {day.verse}</AppText>
        <AppText>{day.reflection}</AppText>
        <AppText variant="label">Our family intention</AppText>
        <AppText>{day.intention}</AppText>
        <AppText variant="label">Pray together</AppText>
        <AppText>{day.prayer}</AppText>
        <AppText variant="small">{novena.close}</AppText>
        <ListenButton id={'novena-' + novena.id + '-' + day.day} text={spoken} />
      </Card>
      <CheckRow label={'We prayed Day ' + day.day} checked={done.includes(day.day)} onToggle={() => toggle(novena.id, day.day)} />
      {done.length === 9 ? <Button label="Pray this novena again" tone="ghost" onPress={() => { restart(novena.id); setPicked(1); }} /> : null}
      <AppText variant="small">{novena.when}</AppText>
    </Screen>
  );
}
