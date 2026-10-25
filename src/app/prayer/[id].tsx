import { useLocalSearchParams } from 'expo-router';
import { Reader } from '../../components/Reader';
import { AppText, Banner, Button, EmptyState, Screen } from '../../components/ui';
import { getPrayer, prayerLibraryNote, prompts } from '../../content/catalog';
import { prayerLocked } from '../../logic/premium';
import { useFamily } from '../../state/FamilyContext';

export default function PrayerScreen() {
  const { id, prompt } = useLocalSearchParams<{ id: string; prompt?: string }>();
  const prayer = id ? getPrayer(id) : null;
  const promptItem = prompt ? prompts.find((item) => item.id === prompt) : null;
  const { isPremium, saved, toggleSaved, markProgress, markTask, family } = useFamily();
  if (!prayer) {
    return (
      <Screen back title="Prayer">
        <EmptyState title="Prayer not found" body="It is not in the shared prayer library." />
      </Screen>
    );
  }
  const locked = prayerLocked(prayer.id, isPremium);
  const body = [`# ${prayer.title}`, '', prayer.text, promptItem ? `\n## Today’s prompt\n${promptItem.intention}\n\n${promptItem.reflection}` : '']
    .filter(Boolean)
    .join('\n');

  return (
    <Reader
      kicker={`${prayer.shelf} · traditional`}
      title={prayer.title}
      body={body}
      locked={locked}
      saved={saved({ kind: 'prayer', id: prayer.id })}
      onToggleSaved={() => toggleSaved({ kind: 'prayer', id: prayer.id })}
      meta={{
        scriptureRefs: prayer.scriptureRefs,
        cccRefs: prayer.cccRefs,
        sources: prayer.sources,
        status: prayer.reviewStatus,
      }}
    >
      <Banner text={prayer.libraryNote || prayerLibraryNote} />
      {prayer.notes ? <AppText>{prayer.notes}</AppText> : null}
      <AppText variant="small">Ages recorded for this prayer: {prayer.ages.join(', ')}</AppText>
      {!locked ? (
        <Button
          label="Add to today’s prayer mark"
          tone="secondary"
          onPress={() => {
            markProgress('prayer', prayer.id, 'completed');
            if (family?.previewDate) markTask(family.previewDate, 'prayer');
          }}
        />
      ) : null}
    </Reader>
  );
}
