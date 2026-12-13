import { router, useLocalSearchParams } from 'expo-router';
import { Reader } from '../../components/Reader';
import { AppText, Button, Card, EmptyState, Screen } from '../../components/ui';
import { getMass } from '../../content/catalog';
import { massLocked } from '../../logic/premium';
import { useFamily } from '../../state/FamilyContext';
import { useToday } from '../../state/useToday';

export default function GospelScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const mass = id ? getMass(id) : null;
  const { isPremium, saved, toggleSaved, markProgress, recordTask } = useFamily();
  const today = useToday();
  if (!mass) {
    return (
      <Screen back title="Mass companion">
        <Card onPress={() => router.push({ pathname: '/decoder', params: { topic: 'mass' } })}>
          <AppText variant="heading">Why do we do that?</AppText>
          <AppText variant="small">Each moment of the Mass in 30 seconds</AppText>
        </Card>
        <EmptyState title="Companion not found" body="This Sunday is not in the mass-companion set." />
      </Screen>
    );
  }
  const locked = massLocked({ season: mass.season, sundayId: mass.sundayId, date: mass.date, freeDate: today.sundayDate, isPremium });
  return (
    <Reader
      kicker={`${mass.date} · ${mass.color}`}
      title={mass.title.replace(/^Mass Companion:\s*/i, '')}
      body={mass.body.replace(/^#\s+[^\n]+\n+/, '')}
      locked={locked}
      saved={saved({ kind: 'gospel', id: mass.id })}
      onToggleSaved={() => toggleSaved({ kind: 'gospel', id: mass.id })}
      meta={{ scriptureRefs: mass.scriptureRefs, cccRefs: mass.cccRefs, sources: mass.sources, status: mass.reviewStatus }}
    >
      <AppText variant="small">A family summary with the Scripture references for this Sunday. Read the readings themselves from your Bible or missalette.</AppText>
      {!locked ? (
        <Button
          label="Mark learning done"
          tone="secondary"
          onPress={() => {
            markProgress('gospel', mass.id, 'completed');
            recordTask('learning');
          }}
        />
      ) : null}
    </Reader>
  );
}
