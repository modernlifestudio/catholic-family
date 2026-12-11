import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { AppText, Card, Chip, Screen } from '../components/ui';
import { MASS_DECODER, ROSARY_DECODER } from '../features/content';
import { RootsText } from '../features/Roots';
import { useT } from '../i18n/useT';

export default function DecoderScreen() {
  const params = useLocalSearchParams<{ topic?: string }>();
  const t = useT();
  const [topic, setTopic] = useState(params.topic === 'rosary' ? 'rosary' : 'mass');
  const [open, setOpen] = useState<string | null>(null);
  const items = topic === 'rosary' ? ROSARY_DECODER : MASS_DECODER;
  return (
    <Screen back title={t('decoder_title')} kicker="30-second answers · ages 7–18">
      <Chip label="The Mass" selected={topic === 'mass'} onPress={() => setTopic('mass')} />
      <Chip label="The Rosary" selected={topic === 'rosary'} onPress={() => setTopic('rosary')} />
      <AppText variant="small">Tap a moment to see why we do it and where it comes from.</AppText>
      {items.map((item) => (
        <Card key={item.id} onPress={() => setOpen(open === item.id ? null : item.id)}>
          <AppText variant="heading">{item.moment}</AppText>
          <AppText variant="small">{item.what}</AppText>
          {open === item.id ? (
            <>
              <AppText>{item.why}</AppText>
              <RootsText roots={item.roots} />
            </>
          ) : null}
        </Card>
      ))}
    </Screen>
  );
}
