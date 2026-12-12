import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { ScrollView } from 'react-native';
import { ListScreen } from '../components/ListScreen';
import { AppText, Card, Chip, EmptyState, SearchField } from '../components/ui';
import { globalIndex } from '../features/globalSearch';
import { AGE_LABELS, itemMatchesAge } from '../logic/age';
import { GLOBAL_KIND_LABEL, globalSearch, routeFor, type GlobalDoc, type GlobalKind } from '../logic/uxWave3';
import { useFamily } from '../state/FamilyContext';

const KINDS: GlobalKind[] = ['prayer', 'story', 'saint', 'quiz', 'sacrament', 'coach', 'station', 'quiet', 'question', 'lectio', 'custom'];
const SECTIONS: { title: string; body: string; href: string }[] = [
  { title: 'Prayers', body: 'Everyday prayers and the Prayer Book', href: '/prayers' },
  { title: 'Bible stories', body: 'Read together, or tap Listen', href: '/library/stories' },
  { title: 'Saints', body: 'By month, theme, and UK and Ireland', href: '/saints' },
  { title: 'Stations of the Cross', body: 'Fourteen stops with Jesus', href: '/stations' },
  { title: 'Quiet Pages', body: 'Silent colouring, including Big shapes', href: '/quiet-pages' },
  { title: 'Customs and Holy Days', body: 'England & Wales, Scotland, Ireland', href: '/customs' },
];

/** Global Search: one on-device index across every section. */
export default function DiscoverScreen() {
  const { ageBand, family } = useFamily();
  const [query, setQuery] = useState('');
  const [kind, setKind] = useState<GlobalKind | null>(null);
  const access = family?.contentAccess ?? 'age-matched';
  const results = useMemo(
    () => globalSearch(globalIndex(), query, kind ? [kind] : null).filter((doc) => !doc.ageGroup || itemMatchesAge({ ageGroup: doc.ageGroup }, ageBand, access)),
    [query, kind, ageBand, access],
  );
  const searching = query.trim().length > 0;
  const open = (doc: GlobalDoc) => {
    if (doc.kind === 'saint' && doc.id.startsWith('uk:')) return router.push(routeFor('uk-saint', doc.id.slice(3)) as never);
    router.push(routeFor(doc.kind, doc.id) as never);
  };
  type Item = { doc?: GlobalDoc; section?: (typeof SECTIONS)[number] };
  const data: Item[] = searching ? results.map((doc) => ({ doc })) : SECTIONS.map((section) => ({ section }));
  return (
    <ListScreen
      back
      title="Search"
      kicker={'Everything · ' + AGE_LABELS[ageBand]}
      header={
        <>
          <SearchField value={query} onChangeText={setQuery} placeholder="Search prayers, saints, stories and more" />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
            <Chip label="All" selected={kind === null} onPress={() => setKind(null)} />
            {KINDS.map((k) => <Chip key={k} label={GLOBAL_KIND_LABEL[k]} selected={kind === k} onPress={() => setKind(kind === k ? null : k)} />)}
          </ScrollView>
          {searching ? <AppText variant="small">{results.length} results</AppText> : null}
        </>
      }
      data={data}
      keyOf={(item, index) => (item.doc ? item.doc.kind + ':' + item.doc.id : 's' + index)}
      renderItem={(item) =>
        item.doc ? (
          <Card accessibilityLabel={item.doc.title} onPress={() => open(item.doc!)}>
            <AppText variant="label">{GLOBAL_KIND_LABEL[item.doc.kind]}</AppText>
            <AppText variant="heading">{item.doc.title}</AppText>
            <AppText variant="small" numberOfLines={2}>{item.doc.text.replace(/[#*_]/g, '')}</AppText>
          </Card>
        ) : (
          <Card accessibilityLabel={item.section!.title} onPress={() => router.push(item.section!.href as never)}>
            <AppText variant="heading">{item.section!.title}</AppText>
            <AppText variant="small">{item.section!.body}</AppText>
          </Card>
        )
      }
      empty={searching ? <EmptyState title="Nothing found" body="Try a shorter word, a saint’s name or a feast." /> : null}
    />
  );
}
