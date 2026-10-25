import { AppText, Card, EmptyState, Screen } from '../components/ui';
import { labelFor } from '../content/catalog';
import { useFamily } from '../state/FamilyContext';

export default function ProgressScreen() {
  const { family, childId } = useFamily();
  if (!family) return null;
  const rows = Object.entries(family.progress).filter(([, value]) => value.childId === childId || childId === 'all');
  return (
    <Screen back title="Progress" kicker="On this device">
      {rows.length === 0 ? (
        <EmptyState title="Nothing opened yet" body="Stories and prayers you open will appear here for the active child." />
      ) : null}
      {rows.map(([key, value]) => {
        const parts = key.split(':');
        const kind = parts[1] ?? '';
        const id = parts.slice(2).join(':');
        return (
          <Card key={key}>
            <AppText variant="label">{value.status === 'completed' ? 'Completed' : 'In progress'}</AppText>
            <AppText variant="heading">{labelFor(kind, id)}</AppText>
            <AppText variant="small">{kind}</AppText>
          </Card>
        );
      })}
    </Screen>
  );
}
