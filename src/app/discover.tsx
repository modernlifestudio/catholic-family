import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { ListScreen } from '../components/ListScreen';
import { AppText, EmptyState, Card, SearchField } from '../components/ui';
import { bibleStories, guides, massCompanions, prayers, printables, quizzes, resolveCycle, saints, searchIndex } from '../content/catalog';
import { AGE_LABELS, itemMatchesAge, preferAgeItems } from '../logic/age';
import { localIso } from '../logic/dates';
import { familyYear } from '../logic/family';
import { searchDocs } from '../logic/search';
import { useFamily } from '../state/FamilyContext';

export default function DiscoverScreen() {
  const { ageBand, family } = useFamily();
  const [query, setQuery] = useState('');
  const access = family?.contentAccess ?? 'age-matched';
  const date = family?.previewDate ?? localIso();
  const cycle = resolveCycle(family ? familyYear(family) : 'auto', date);
  const results = useMemo(() => {
    const found = searchDocs(searchIndex(), query, 40);
    return found.filter((doc) => itemMatchesAge({ ageGroup: doc.ageGroup }, ageBand, access));
  }, [query, ageBand, access]);
  const cards = [
    { title: 'Sunday Mass', body: `A family companion for each Sunday of Year ${cycle}, written for this age.`, href: '/library/mass' as const, count: massCompanions.filter((item) => item.yearCycle === cycle && itemMatchesAge({ ageGroup: item.ageGroup }, ageBand, access)).length },
    { title: 'Stories', body: 'Bible stories, saint stories, and virtue lessons, by age.', href: '/library/stories' as const, count: bibleStories.filter((item) => item.kind === 'bible-story' && itemMatchesAge({ ageGroup: item.ageGroup }, ageBand, access)).length },
    { title: 'Saints', body: 'Saints of the Church year, with a page for every age.', href: '/library/saints' as const, count: saints.length },
    { title: 'Prayers', body: 'Traditional prayers from the shared prayer library.', href: '/library/prayers' as const, count: prayers.length },
    { title: 'Games and quizzes', body: 'Quizzes, saint games and story order, made for this age.', href: '/library/games' as const, count: quizzes.filter((item) => itemMatchesAge({ ageGroup: item.ageGroup }, ageBand, access)).length },
    { title: 'Printables', body: 'One pack for each virtue week, made for this age: colouring and crafts for the youngest, puzzle sheets for 8–11, worksheets and journals for teens.', href: '/library/printables' as const, count: preferAgeItems(printables, ageBand, access, (item) => String(item.weekNumber)).length },
    { title: 'Parent guides', body: 'The same topics, with coaching written for this age.', href: '/library/guides' as const, count: preferAgeItems(guides, ageBand, access, (item) => String(item.index)).length },
  ];

  const searching = query.trim().length > 0;
  return (
    <ListScreen
      back
      title="Search"
      kicker={'Year ' + cycle + ' · ' + AGE_LABELS[ageBand]}
      header={
        <>
          <SearchField value={query} onChangeText={setQuery} placeholder="Search stories, saints, prayers" />
          {searching ? <AppText variant="small">{results.length} results for this age</AppText> : null}
        </>
      }
      data={(searching ? results.map((doc) => ({ doc })) : cards.map((card) => ({ card }))) as { doc?: (typeof results)[number]; card?: (typeof cards)[number] }[]}
      keyOf={(item, index) => (searching ? 'r' : 'c') + index}
      renderItem={(item) => {
        if (searching) {
          const doc = item.doc!;
          return (
            <Card accessibilityLabel={doc.title} onPress={() => openDoc(doc.kind, doc.id)}>
              <AppText variant="label">{kindLabel(doc.kind)}</AppText>
              <AppText variant="heading">{doc.title}</AppText>
              <AppText variant="small" numberOfLines={2}>{doc.text.replace(/[#`*]/g, '')}</AppText>
            </Card>
          );
        }
        const card = item.card!;
        return (
          <Card accessibilityLabel={card.title} onPress={() => router.push(card.href)}>
            <AppText variant="heading">{card.title}</AppText>
            <AppText variant="small">{card.body}</AppText>
            <AppText variant="label">{card.count} for this age</AppText>
          </Card>
        );
      }}
      empty={searching ? <EmptyState title="Nothing found" body="Try a shorter word, a saint’s name or a feast." /> : null}
    />
  );
}

function kindLabel(kind: string): string {
  if (kind === 'gospel') return 'Sunday Mass';
  if (kind === 'story' || kind === 'bible') return 'Story';
  if (kind === 'feast') return 'Feast day';
  if (kind === 'guide') return 'Parent guide';
  if (kind === 'printable') return 'Printable';
  if (kind === 'quiz') return 'Quiz';
  if (kind === 'saint') return 'Saint';
  if (kind === 'prayer') return 'Prayer';
  if (kind === 'virtue') return 'Virtue';
  return 'Library';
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
  else if (kind === 'gospel') router.push({ pathname: '/gospel/[id]', params: { id } });
}
