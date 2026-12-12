import { useLocalSearchParams } from 'expo-router';
import { CollectionPicker } from '../../components/CollectionPicker';
import { ListenButton } from '../../components/Listen';
import { AppText, Card, EmptyState, Screen } from '../../components/ui';
import { BIG_QUESTIONS, BIG_TOPICS } from '../../features/bigQuestions';

export default function BigQuestionScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const q = BIG_QUESTIONS.find((x) => x.id === id);
  if (!q) {
    return (
      <Screen back title="Big Questions">
        <EmptyState title="Not found" body="This question is not in the app." />
      </Screen>
    );
  }
  return (
    <Screen back title={q.question} kicker={BIG_TOPICS.find((t) => t.id === q.topic)?.label}>
      <AppText>{q.answer}</AppText>
      <ListenButton id={'bq-' + q.id} text={q.question + ' ' + q.answer} />
      <Card>
        <AppText variant="label">Think it through</AppText>
        <AppText>{q.think}</AppText>
      </Card>
      <AppText variant="small">Scripture: {q.scripture.join('; ')} · Catechism {q.ccc.join(', ')}</AppText>
      <CollectionPicker item={{ kind: 'question', id: q.id, title: q.question }} />
    </Screen>
  );
}
