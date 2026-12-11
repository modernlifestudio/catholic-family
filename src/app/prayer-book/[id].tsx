import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { listen, stopListening } from '../../audio/voice';
import { PrayerText } from '../../components/PrayerText';
import { AppText, Button, EmptyState, PremiumPanel, Screen } from '../../components/ui';
import { bookPrayerLocked, prayerBookMeta, prayerText } from '../../prayerbook/library';
import { useFamily } from '../../state/FamilyContext';
import { lightCandle } from '../../state/sanctuaryStore';

export default function BookPrayerScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { isPremium } = useFamily();
  const [playing, setPlaying] = useState(false);
  const [prayed, setPrayed] = useState(false);
  useEffect(() => () => stopListening(), []);
  const prayer = prayerBookMeta().prayers.find((p) => p.id === id) ?? null;
  const body = prayer ? prayerText(prayer.id) : null;
  if (!prayer || !body) {
    return (
      <Screen back title="Prayer">
        <EmptyState title="Not found" body="This prayer is not in the prayer book." actionLabel="Back" onAction={() => router.back()} />
      </Screen>
    );
  }
  if (bookPrayerLocked(prayer, isPremium)) {
    return (
      <Screen back title={prayer.t}>
        <PremiumPanel />
      </Screen>
    );
  }
  const toggle = () => {
    if (playing) {
      stopListening();
      setPlaying(false);
      return;
    }
    setPlaying(true);
    listen(prayer.id, body.text, () => setPlaying(false));
  };
  return (
    <Screen back title={prayer.t} kicker={prayer.s || undefined}>
      {body.rubric ? <AppText variant="small">{body.rubric}</AppText> : null}
      <PrayerText text={body.text} />
      <Button label={playing ? 'Stop' : 'Listen'} tone="secondary" onPress={toggle} />
      {prayed ? (
        <AppText variant="small">A quiet light is in your sanctuary.</AppText>
      ) : (
        <Button label="We prayed this" tone="ghost" onPress={() => {
          setPrayed(true);
          void lightCandle('prayer');
        }} />
      )}
      {body.about ? <AppText variant="small">{body.about}</AppText> : null}
      {body.replaced?.source ? <AppText variant="small">Text: {body.replaced.source}</AppText> : null}
    </Screen>
  );
}
