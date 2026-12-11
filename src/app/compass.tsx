import { useState } from 'react';
import { AppText, Button, Card, Screen } from '../components/ui';
import { DILEMMAS, YOUNG_SAINTS } from '../features/content';
import { RootsText } from '../features/Roots';
import { useT } from '../i18n/useT';

export default function CompassScreen() {
  const t = useT();
  const [id, setId] = useState<string | null>(null);
  const [reveal, setReveal] = useState(false);
  const item = DILEMMAS.find((d) => d.id === id);
  if (!item) {
    return (
      <Screen back title={t('compass_title')} kicker="Ages 13–18 · 90 seconds each">
        <AppText variant="small">Everyday dilemmas, and how young saints faced something similar.</AppText>
        {DILEMMAS.map((d) => (
          <Card key={d.id} onPress={() => { setId(d.id); setReveal(false); }}>
            <AppText variant="heading">{d.title}</AppText>
            <AppText variant="small">{d.situation}</AppText>
          </Card>
        ))}
      </Screen>
    );
  }
  const saint = YOUNG_SAINTS.find((s) => s.id === item.saintId);
  return (
    <Screen back onBack={() => setId(null)} title={item.title} kicker={t('compass_title')}>
      <Card>
        <AppText>{item.situation}</AppText>
        <AppText variant="heading">{item.question}</AppText>
      </Card>
      <AppText variant="small">Take a moment to decide before you reveal.</AppText>
      {reveal ? (
        <>
          {saint ? (
            <Card>
              <AppText variant="label">{saint.name} · {saint.years} · feast {saint.feast}</AppText>
              <AppText>{item.saintMoment}</AppText>
              <AppText variant="small">{saint.note}</AppText>
            </Card>
          ) : null}
          <Card>
            <AppText variant="label">Try this</AppText>
            <AppText>{item.tryThis}</AppText>
            <RootsText roots={item.roots} />
          </Card>
        </>
      ) : (
        <Button label="What did a young saint do?" onPress={() => setReveal(true)} />
      )}
      <Button label="Back to dilemmas" tone="secondary" onPress={() => setId(null)} />
    </Screen>
  );
}
