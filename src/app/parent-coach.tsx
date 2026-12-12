import { CollectionPicker } from '../components/CollectionPicker';
import { ScrollView } from 'react-native';
import { useMemo, useState } from 'react';
import { ListScreen } from '../components/ListScreen';
import { AppText, Card, Chip, EmptyState, SearchField } from '../components/ui';
import { COACH_CATEGORIES, PARENT_QA, type CoachCategory } from '../features/parentCoachQA';
import { matchesQuery } from '../logic/uxWave2';

/** Parent coach: 60 practical questions and answers, searchable and grouped by topic. */
export default function ParentCoachScreen() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<CoachCategory | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  const rows = useMemo(
    () => PARENT_QA.filter((q) => (!category || q.category === category) && matchesQuery([q.question, q.answer], query)),
    [query, category],
  );
  const label = (id: CoachCategory) => COACH_CATEGORIES.find((c) => c.id === id)?.label ?? '';
  return (
    <ListScreen
      back
      title="Parent coach"
      kicker={PARENT_QA.length + ' questions parents ask'}
      header={
        <>
          <SearchField value={query} onChangeText={setQuery} placeholder="Search questions" />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
            <Chip label="All topics" selected={category === null} onPress={() => setCategory(null)} />
            {COACH_CATEGORIES.map((c) => (
              <Chip key={c.id} label={c.label} selected={category === c.id} onPress={() => setCategory(category === c.id ? null : c.id)} />
            ))}
          </ScrollView>
        </>
      }
      data={rows}
      keyOf={(q) => q.id}
      renderItem={(q) => (
        <Card accessibilityLabel={q.question} onPress={() => setOpen(open === q.id ? null : q.id)}>
          <AppText variant="label">{label(q.category)}</AppText>
          <AppText variant="heading">{q.question}</AppText>
          {open === q.id ? (
            <>
              <AppText>{q.answer}</AppText>
              <AppText variant="small">Scripture: {q.scripture.join('; ')} · Catechism {q.ccc.join(', ')}</AppText>
              <CollectionPicker item={{ kind: 'coach', id: q.id, title: q.question }} />
            </>
          ) : null}
        </Card>
      )}
      empty={<EmptyState title="No questions found" body="Try another word or topic." />}
    />
  );
}
