import { router } from 'expo-router';
import { useState } from 'react';
import { guides, massCompanions } from '../../content/catalog';
import { guideLocked } from '../../logic/premium';
import { useFamily } from '../../state/FamilyContext';
import { AppText, Banner, Card, Screen, SearchField } from '../../components/ui';
import { itemMatchesAge } from '../../logic/age';

export default function ParentScreen() {
  const { isPremium, ageBand, family } = useFamily();
  const [query, setQuery] = useState('');
  const access = family?.contentAccess ?? 'all-ages';
  const list = guides.filter((guide) => {
    const blob = `${guide.title} ${guide.topic}`.toLowerCase();
    return !query.trim() || blob.includes(query.trim().toLowerCase());
  });
  const mass = massCompanions.find((item) => item.ageGroup === ageBand && item.sundayId === 'advent-1-2026');

  return (
    <Screen title="Parent Hub" kicker="For you, not a child chat">
      <Banner text="Guidance here is for parents. It does not replace a priest, catechist, or other trusted adviser. Nothing on this tab is a conversation for children." />
      <Card onPress={() => router.push('/assistant')}>
        <AppText variant="label">Assistant</AppText>
        <AppText variant="heading">Search the library</AppText>
        <AppText variant="small">
          No live language model is required. Questions use guided templates and the content already on the device.
        </AppText>
      </Card>
      {mass ? (
        <Card onPress={() => router.push({ pathname: '/gospel/[id]', params: { id: mass.id } })}>
          <AppText variant="label">Sunday sample</AppText>
          <AppText variant="heading">{mass.title}</AppText>
          <AppText variant="small">{mass.scriptureRefs.join(' · ')}</AppText>
        </Card>
      ) : null}
      <SearchField value={query} onChangeText={setQuery} placeholder="Search parent guides" />
      {list.length === 0 ? <AppText>No guide matches that search.</AppText> : null}
      {list.map((guide) => (
        <Card key={guide.id} onPress={() => router.push({ pathname: '/guide/[id]', params: { id: guide.id } })}>
          <AppText variant="label">{guide.topic}</AppText>
          <AppText variant="heading">{guide.title}</AppText>
          {guideLocked(guide.index, isPremium) ? <AppText variant="small">Premium</AppText> : null}
          {!itemMatchesAge({ ages: ['shared'] }, ageBand, access) ? null : null}
        </Card>
      ))}
    </Screen>
  );
}
