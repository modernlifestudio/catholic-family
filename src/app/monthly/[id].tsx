import { useLocalSearchParams } from 'expo-router';
import { Reader } from '../../components/Reader';
import { EmptyState, Screen } from '../../components/ui';
import { getMonthly } from '../../content/catalog';
import { monthlyLocked } from '../../logic/premium';
import { useFamily } from '../../state/FamilyContext';

export default function MonthlyScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const item = id ? getMonthly(id) : null;
  const { isPremium } = useFamily();
  if (!item) {
    return (
      <Screen back title="Monthly challenge">
        <EmptyState title="Not found" body="This monthly challenge is not in the library." />
      </Screen>
    );
  }
  return (
    <Reader
      kicker={`${item.year}-${String(item.month).padStart(2, '0')}`}
      title={item.title}
      body={item.body}
      locked={monthlyLocked(item.year, item.month, isPremium)}
      meta={{ scriptureRefs: item.scriptureRefs, cccRefs: item.cccRefs, sources: item.sources, status: item.reviewStatus }}
    />
  );
}
