import { useLocalSearchParams } from 'expo-router';
import { Reader } from '../../components/Reader';
import { Button, EmptyState, Screen } from '../../components/ui';
import { getVirtueLesson, virtueByWeek, virtueDefinitions, virtueLessons } from '../../content/catalog';
import { virtueLocked } from '../../logic/premium';
import { useFamily } from '../../state/FamilyContext';

export default function VirtueScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { ageBand, isPremium, saved, toggleSaved, markProgress, markTask, family } = useFamily();
  const lesson =
    (id ? getVirtueLesson(id) : null) ??
    virtueLessons.find((item) => item.virtueId === id && item.ageGroup === ageBand) ??
    null;
  const definition = lesson ? virtueByWeek(lesson.weekNumber) : virtueDefinitions.find((item) => item.id === id) ?? null;
  if (!lesson && !definition) {
    return (
      <Screen back title="Virtue">
        <EmptyState title="Virtue not found" body="This id is not in the virtue lessons." />
      </Screen>
    );
  }
  const week = lesson?.weekNumber ?? definition?.weekNumber ?? null;
  const locked = virtueLocked(week, isPremium);
  const body = lesson?.body ?? definition?.definition ?? '';
  const itemId = lesson?.id ?? definition?.id ?? 'virtue';
  return (
    <Reader
      kicker={definition?.seasonContext ?? 'Virtue'}
      title={lesson?.title ?? definition?.title ?? 'Virtue'}
      body={body}
      locked={locked}
      saved={saved({ kind: 'virtue', id: itemId })}
      onToggleSaved={() => toggleSaved({ kind: 'virtue', id: itemId })}
      meta={{
        scriptureRefs: lesson?.scriptureRefs ?? definition?.scriptureRefs,
        cccRefs: lesson?.cccRefs ?? definition?.cccRefs,
        sources: lesson?.sources,
        status: lesson?.reviewStatus ?? definition?.reviewStatus,
      }}
    >
      {!locked ? (
        <Button
          label="We practised this"
          onPress={() => {
            markProgress('virtue', itemId, 'completed');
            if (family?.previewDate) markTask(family.previewDate, 'virtue');
          }}
        />
      ) : null}
    </Reader>
  );
}
