import { router } from 'expo-router';
import { SanctuaryArt } from '../components/Sanctuary';
import { AppText, Button, Card, Screen } from '../components/ui';
import { localIso } from '../logic/dates';
import { litToday, SANCTUARY_COPY, visibleLights } from '../logic/sanctuary';
import { useSanctuary } from '../state/sanctuaryStore';

/** The household sanctuary: a calm place that only grows. No counts, no streaks. */
export default function SanctuaryScreen() {
  const { state, light } = useSanctuary();
  const done = litToday(state, localIso());
  return (
    <Screen back title={SANCTUARY_COPY.title} kicker="Spiritual Heart">
      <SanctuaryArt lit={visibleLights(state)} />
      <AppText>{state.days.length === 0 ? SANCTUARY_COPY.empty : SANCTUARY_COPY.line}</AppText>
      {done ? <AppText variant="heading">{SANCTUARY_COPY.done}</AppText> : <Button label={SANCTUARY_COPY.button} onPress={() => light('candle')} />}
      <Card onPress={() => router.push('/capsule')}>
        <AppText variant="heading">Answered prayers and the Year of Grace</AppText>
        <AppText variant="small">What we are praying for, and the graces we noticed</AppText>
      </Card>
      <Card onPress={() => router.push('/mass-follow')}>
        <AppText variant="heading">Follow the Mass</AppText>
        <AppText variant="small">“We were at Mass” adds a light here</AppText>
      </Card>
    </Screen>
  );
}
