import { useLocalSearchParams } from 'expo-router';
import { Reader } from '../../components/Reader';
import { EmptyState, Screen } from '../../components/ui';
import { getFeastActivity } from '../../content/catalog';

export default function FeastScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const feast = id ? getFeastActivity(id) : null;
  if (!feast) {
    return (
      <Screen back title="Feast">
        <EmptyState title="Activity not found" body="This feast activity is not in the library." />
      </Screen>
    );
  }
  return (
    <Reader
      kicker={feast.feastDate}
      title={feast.title}
      body={feast.body}
      meta={{ scriptureRefs: feast.scriptureRefs, cccRefs: feast.cccRefs, sources: feast.sources, status: feast.reviewStatus }}
    />
  );
}
