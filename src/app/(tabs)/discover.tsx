import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { View } from 'react-native';
import { AppText, Card, Screen, SearchField } from '../../components/ui';
import { bibleStories, guides, prayers, printables, quizzes, saints, searchIndex } from '../../content/catalog';
import { itemMatchesAge } from '../../logic/age';
import { searchDocs } from '../../logic/search';
import { useFamily } from '../../state/FamilyContext';

const CARDS = [
  { title: 'Stories', body: 'Bible stories, saint stories, and virtue lessons, by age.', href: '/library/stories' as const, count: () => bibleStories.filter((item) => item.kind === 'bible-story').length },
  { title: 'Saints', body: 'Roster of 313 commemorations, with age-band profiles where the library has them.', href: '/library/saints' as const, count: () => saints.length },
  { title: 'Prayers', body: 'Traditional prayers from the shared prayer library.', href: '/library/prayers' as const, count: () => prayers.length },
  { title: 'Games and quizzes', body: 'Quizzes from the library, plus games built only from roster and story order.', href: '/library/games' as const, count: () => quizzes.length },
  { title: 'Printables', body: 'Text outlines. The app can make a PDF. No illustrated PDF files are in the library.', href: '/library/printables' as const, count: () => printables.length },
  { title: 'Parent guides', body: 'Practical articles for the home.', href: '/library/guides' as const, count: () => guides.length },
];

export default function DiscoverScreen() {
  const { ageBand, family } = useFamily();
  const [query, setQuery] = useState('');
  const access = family?.contentAccess ?? 'age-matched';
  const results = useMemo(() => {
    const found = searchDocs(searchIndex(), query, 40);
    return found.filter((doc) => itemMatchesAge({ ageGroup: doc.ageGroup }, ageBand, access));
  }, [query, ageBand, access]);

  return (
    <Screen title="Discover" kicker="The library">
      <SearchField value={query} onChangeText={setQuery} placeholder="Search stories, saints, prayers" />
      {query.trim() ? (
        <View style={{ gap: 8 }}>
          {results.length === 0 ? <AppText>No library titles match that search.</AppText> : null}
          {results.map((doc) => (
            <Card key={`${doc.kind}-${doc.id}-${doc.ageGroup ?? ''}`} onPress={() => openDoc(doc.kind, doc.id)}>
              <AppText variant="label">{doc.kind}</AppText>
              <AppText variant="heading">{doc.title}</AppText>
              <AppText variant="small" numberOfLines={2}>
                {doc.text}
              </AppText>
            </Card>
          ))}
        </View>
      ) : (
        CARDS.map((card) => (
          <Card key={card.title} onPress={() => router.push(card.href)}>
            <AppText variant="heading">{card.title}</AppText>
            <AppText variant="small">{card.body}</AppText>
            <AppText variant="label">{card.count()} in the library</AppText>
          </Card>
        ))
      )}
    </Screen>
  );
}

function openDoc(kind: string, id: string) {
  if (kind === 'story' || kind === 'bible') router.push({ pathname: '/story/[id]', params: { id } });
  else if (kind === 'saint') router.push({ pathname: '/saint/[id]', params: { id } });
  else if (kind === 'virtue') router.push({ pathname: '/virtue/[id]', params: { id } });
  else if (kind === 'prayer') router.push({ pathname: '/prayer/[id]', params: { id } });
  else if (kind === 'quiz') router.push({ pathname: '/quiz/[id]', params: { id } });
  else if (kind === 'guide') router.push({ pathname: '/guide/[id]', params: { id } });
  else if (kind === 'printable') router.push({ pathname: '/printable/[id]', params: { id } });
  else if (kind === 'feast') router.push({ pathname: '/feast/[id]', params: { id } });
}
