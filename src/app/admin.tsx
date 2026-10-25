import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { AppText, Banner, Card, Screen, SearchField } from '../components/ui';
import { contentStats, searchIndex } from '../content/catalog';
import { searchDocs } from '../logic/search';

export default function AdminScreen() {
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<string | null>(null);
  const results = useMemo(() => (query.trim() ? searchDocs(searchIndex(), query, 25) : []), [query]);
  return (
    <Screen back title="Content preview" kicker="Read only">
      <Banner text="This is a preview of the bundled library, not a publishing CMS. Draft, review, and publish workflow for a web admin comes later. Nothing here is auto-published from a model." />
      <AppText variant="small">Generated {contentStats.generatedAt}</AppText>
      <AppText>
        Year {contentStats.liturgicalYear}, {contentStats.range.start} to {contentStats.range.end}, Sunday cycle {contentStats.sundayCycle}.
      </AppText>
      {(contentStats.years ?? []).map((year) => (
        <Card key={year.cycle}>
          <AppText variant="heading">Cycle {year.cycle}</AppText>
          <AppText variant="small">
            {year.start} – {year.end} · {year.sundays} Sundays · {year.reviewStatus}
          </AppText>
        </Card>
      ))}
      {Object.entries(contentStats.counts).map(([key, value]) => (
        <Card key={key}>
          <AppText variant="heading">{key}</AppText>
          <AppText>{value}</AppText>
        </Card>
      ))}
      <AppText variant="heading">Review status</AppText>
      {Object.entries(contentStats.reviewStatus).map(([group, counts]) => (
        <Card key={group} onPress={() => setStatus(group)}>
          <AppText variant="heading">{group}</AppText>
          <AppText variant="small">{Object.entries(counts).map(([name, count]) => `${name}: ${count}`).join(' · ')}</AppText>
        </Card>
      ))}
      {status ? <AppText variant="small">Selected group: {status}. Open an item from search to read it at the child’s age in the normal screens.</AppText> : null}
      <SearchField value={query} onChangeText={setQuery} placeholder="Find a title" />
      {results.map((doc) => (
        <Card key={`${doc.kind}-${doc.id}`} onPress={() => openDoc(doc.kind, doc.id)}>
          <AppText variant="label">{doc.kind}</AppText>
          <AppText variant="heading">{doc.title}</AppText>
        </Card>
      ))}
      {Object.entries(contentStats.honesty).map(([key, value]) => (
        <AppText key={key} variant="small">
          {value}
        </AppText>
      ))}
    </Screen>
  );
}

function openDoc(kind: string, id: string) {
  if (kind === 'saint') router.push({ pathname: '/saint/[id]', params: { id } });
  else if (kind === 'prayer') router.push({ pathname: '/prayer/[id]', params: { id } });
  else if (kind === 'guide') router.push({ pathname: '/guide/[id]', params: { id } });
  else if (kind === 'story' || kind === 'bible') router.push({ pathname: '/story/[id]', params: { id } });
  else if (kind === 'quiz') router.push({ pathname: '/quiz/[id]', params: { id } });
  else if (kind === 'printable') router.push({ pathname: '/printable/[id]', params: { id } });
  else if (kind === 'feast') router.push({ pathname: '/feast/[id]', params: { id } });
  else if (kind === 'virtue') router.push({ pathname: '/virtue/[id]', params: { id } });
  else if (kind === 'gospel') router.push({ pathname: '/gospel/[id]', params: { id } });
}
