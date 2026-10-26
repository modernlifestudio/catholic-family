import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { AppText, Button, Card, Screen, SearchField } from '../components/ui';
import { DEVELOPER_WEBSITE, SUPPORT_EMAIL } from '../config/offers';
import { contentStats, searchIndex } from '../content/catalog';
import { openExternal } from '../logic/deviceActions';
import { useT } from '../i18n/useT';
import { searchDocs } from '../logic/search';

const COUNT_LABELS: Record<string, string> = {
  bibleStories: 'Bible stories',
  saints: 'Saints',
  saintProfiles: 'Saint pages',
  prayers: 'Prayers',
  prompts: 'Prayer prompts',
  quizzes: 'Quizzes',
  seasons: 'Seasons',
  feastActivities: 'Feast activities',
  dailyPlans: 'Daily plans',
  massCompanions: 'Mass companions',
  discussions: 'Discussions',
  printables: 'Printables',
  guides: 'Parent guides',
  virtues: 'Virtue lessons',
  monthly: 'Monthly challenges',
  sundays: 'Sundays',
};

export default function AboutLibraryScreen() {
  const t = useT();
  const [query, setQuery] = useState('');
  const results = useMemo(() => (query.trim() ? searchDocs(searchIndex(), query, 25) : []), [query]);
  return (
    <Screen back title={t('about_title')}>
      <Card>
        <AppText variant="heading">Catholic Family</AppText>
        <AppText variant="small">{SUPPORT_EMAIL}</AppText>
        <AppText variant="small">{DEVELOPER_WEBSITE}</AppText>
        <Button label={t('website')} tone="secondary" onPress={() => void openExternal(DEVELOPER_WEBSITE)} />
      </Card>
      <AppText>{t('about_body')}</AppText>
      <AppText variant="small">
        {contentStats.range.start} – {contentStats.range.end}
      </AppText>
      {(contentStats.years ?? []).map((year) => (
        <Card key={year.cycle}>
          <AppText variant="heading">
            {year.cycle} · {year.liturgicalYear}
          </AppText>
          <AppText variant="small">
            {year.start} – {year.end}
          </AppText>
          <AppText variant="small">
            {year.sundays} Sundays · {year.majorFeasts} feasts
          </AppText>
        </Card>
      ))}
      {Object.entries(contentStats.counts)
        .filter(([key]) => COUNT_LABELS[key])
        .map(([key, value]) => (
          <Card key={key}>
            <AppText variant="heading">{COUNT_LABELS[key]}</AppText>
            <AppText>{value}</AppText>
          </Card>
        ))}
      <SearchField value={query} onChangeText={setQuery} placeholder={t('about_search')} />
      {results.map((doc) => (
        <Card key={`${doc.kind}-${doc.id}`} onPress={() => openDoc(doc.kind, doc.id)}>
          <AppText variant="heading">{doc.title}</AppText>
        </Card>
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
