import { useLocalSearchParams } from 'expo-router';
import { Reader } from '../../components/Reader';
import { Button, EmptyState, Screen } from '../../components/ui';
import { getDiscussion } from '../../content/catalog';
import { virtueLocked } from '../../logic/premium';
import { useFamily } from '../../state/FamilyContext';

export default function DiscussionScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const item = id ? getDiscussion(id) : null;
  const { isPremium, markTask, markProgress, family } = useFamily();
  if (!item) {
    return (
      <Screen back title="Discussion">
        <EmptyState title="Discussion not found" body="This guide is not in the library." />
      </Screen>
    );
  }
  const locked = virtueLocked(item.weekNumber, isPremium);
  return (
    <Reader
      kicker={`Ages ${item.ageGroup}`}
      title={item.title}
      body={item.body}
      locked={locked}
      meta={{ scriptureRefs: item.scriptureRefs, cccRefs: item.cccRefs, sources: item.sources, status: item.reviewStatus }}
    >
      {!locked ? (
        <Button
          label="We talked about this"
          onPress={() => {
            markProgress('discussion', item.id, 'completed');
            if (family?.previewDate) markTask(family.previewDate, 'discussion');
          }}
        />
      ) : null}
    </Reader>
  );
}
