import { useLocalSearchParams } from 'expo-router';
import { Reader } from '../../components/Reader';
import { Banner, Button, EmptyState, Screen } from '../../components/ui';
import { getMass } from '../../content/catalog';
import { massLocked } from '../../logic/premium';
import { useFamily } from '../../state/FamilyContext';

export default function GospelScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const mass = id ? getMass(id) : null;
  const { isPremium, saved, toggleSaved, markProgress, markTask, family } = useFamily();
  if (!mass) {
    return (
      <Screen back title="Mass companion">
        <EmptyState title="Companion not found" body="This Sunday is not in the mass-companion set." />
      </Screen>
    );
  }
  const locked = massLocked({ season: mass.season, sundayId: mass.sundayId, isPremium });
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
      <Banner text="References and a family summary from the library. This is not the full lectionary text, and it is not official Church commentary." />
      {!locked ? (
        <Button
          label="Mark learning done"
          tone="secondary"
          onPress={() => {
            markProgress('gospel', mass.id, 'completed');
            if (family?.previewDate) markTask(family.previewDate, 'learning');
          }}
        />
      ) : null}
    </Reader>
  );
}
