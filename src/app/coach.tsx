import { useState } from 'react';
import { View } from 'react-native';
import { AppText, Card, Chip, Screen } from '../components/ui';
import { AGE_BANDS, type AgeBand } from '../content/types';
import { ALL_COACH } from '../features/coachExtra';
import { RootsText } from '../features/Roots';
import { useT } from '../i18n/useT';
import { AGE_LABELS } from '../logic/age';
import { useFamily } from '../state/FamilyContext';

export default function CoachScreen() {
  const t = useT();
  const { ageBand } = useFamily();
  const [band, setBand] = useState<AgeBand>(ageBand);
  const [open, setOpen] = useState<string | null>(null);
  return (
    <Screen back title={t('coach_title')} kicker="30-second scripts for parents">
      <AppText variant="small">Words you can use when a child asks something hard. Choose the age, then a question.</AppText>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {AGE_BANDS.map((item) => (
          <Chip key={item} label={AGE_LABELS[item]} selected={band === item} onPress={() => setBand(item)} />
        ))}
      </View>
      {ALL_COACH.map((q) => (
        <Card key={q.id} onPress={() => setOpen(open === q.id ? null : q.id)}>
          <AppText variant="heading">“{q.question}”</AppText>
          {open === q.id ? (
            <>
              <AppText variant="label">You could say</AppText>
              <AppText>{q.scripts[band]}</AppText>
              <AppText variant="small">Tip: {q.tip}</AppText>
              <RootsText roots={q.roots} />
            </>
          ) : null}
        </Card>
      ))}
    </Screen>
  );
}
