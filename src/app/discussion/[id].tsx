import { router, useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';
import { ParentAgeMenu } from '../../components/AgeBar';
import { Reader } from '../../components/Reader';
import { Button, EmptyState, Screen } from '../../components/ui';
import { discussions, getDiscussion } from '../../content/catalog';
import { virtueLocked } from '../../logic/premium';
import { useFamily } from '../../state/FamilyContext';

export default function DiscussionScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const item = id ? getDiscussion(id) : null;
  const { isPremium, recordTask, markProgress } = useFamily();
  if (!item) {
    return (
      <Screen back title="Discussion">
        <EmptyState title="Discussion not found" body="This guide is not in the library." />
      </Screen>
    );
  }
  const locked = virtueLocked(item.weekNumber, isPremium);
  // Build 23: the same week's talk for another age, so parents can tailor it to each child.
  const sibling = (band: string) =>
    discussions.find((d) => d.ageGroup === band && d.weekNumber === item.weekNumber && (d.yearCycle ?? null) === (item.yearCycle ?? null)) ??
    discussions.find((d) => d.ageGroup === band && d.weekNumber === item.weekNumber);
  return (
    <Reader
      kicker={`Ages ${item.ageGroup}`}
      title={item.title}
      body={item.body}
      locked={locked}
      meta={{ scriptureRefs: item.scriptureRefs, cccRefs: item.cccRefs, sources: item.sources, status: item.reviewStatus }}
    >
      <View style={{ marginBottom: 4 }}>
        <ParentAgeMenu
          value={item.ageGroup}
          onPick={(band) => {
            const next = sibling(band);
            if (next && next.id !== item.id) router.replace({ pathname: '/discussion/[id]', params: { id: next.id } });
          }}
        />
      </View>
      {!locked ? (
        <Button
          label="We talked about this"
          onPress={() => {
            markProgress('discussion', item.id, 'completed');
            recordTask('discussion');
          }}
        />
      ) : null}
    </Reader>
  );
}
