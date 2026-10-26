import { useLocalSearchParams } from 'expo-router';
import { Reader } from '../../components/Reader';
import { EmptyState, Screen } from '../../components/ui';
import { getFeastActivity, saints } from '../../content/catalog';
import { formatLong } from '../../logic/dates';
import { displayFeastName, presentFeastBody } from '../../logic/present';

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
  const title = displayFeastName(feast.feastId, saints.find((saint) => saint.id === feast.feastId)?.name);
  return (
    <Reader
      kicker={formatLong(feast.feastDate)}
      title={title}
      body={presentFeastBody(feast.body, title)}
      meta={{ scriptureRefs: feast.scriptureRefs, cccRefs: feast.cccRefs, sources: feast.sources }}
    />
  );
}
