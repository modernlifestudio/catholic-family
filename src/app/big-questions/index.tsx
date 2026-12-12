import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { ScrollView } from 'react-native';
import { ListScreen } from '../../components/ListScreen';
import { AppText, Card, Chip, EmptyState, SearchField } from '../../components/ui';
import { BIG_QUESTIONS, BIG_TOPICS, type BigTopic } from '../../features/bigQuestions';
import { matchesQuery } from '../../logic/uxWave2';

/** Big Questions for teens: honest answers, grounded in Scripture and the Catechism. */
export default function BigQuestionsScreen() {
  const [query, setQuery] = useState('');
  const [topic, setTopic] = useState<BigTopic | null>(null);
  const rows = useMemo(() => BIG_QUESTIONS.filter((q) => (!topic || q.topic === topic) && matchesQuery([q.question, q.answer], query)), [query, topic]);
  return (
    <ListScreen
      back
      title="Big Questions"
      kicker={BIG_QUESTIONS.length + ' faith explorations'}
      header={
        <>
          <SearchField value={query} onChangeText={setQuery} placeholder="Search questions" />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
            <Chip label="All" selected={topic === null} onPress={() => setTopic(null)} />
            {BIG_TOPICS.map((t) => <Chip key={t.id} label={t.label} selected={topic === t.id} onPress={() => setTopic(topic === t.id ? null : t.id)} />)}
          </ScrollView>
        </>
      }
      data={rows}
      keyOf={(q) => q.id}
      renderItem={(q) => (
        <Card accessibilityLabel={q.question} onPress={() => router.push({ pathname: '/big-questions/[id]', params: { id: q.id } })}>
          <AppText variant="label">{BIG_TOPICS.find((t) => t.id === q.topic)?.label}</AppText>
          <AppText variant="heading">{q.question}</AppText>
        </Card>
      )}
      empty={<EmptyState title="No questions found" body="Try another word or topic." />}
    />
  );
}
