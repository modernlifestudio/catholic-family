import { router } from 'expo-router';
import { useState } from 'react';
import { YearSwitcher } from '../../components/YearSwitcher';
import { guides, massCompanions, resolveCycle, seasons, yearByCycle } from '../../content/catalog';
import { localIso } from '../../logic/dates';
import { familyYear } from '../../logic/family';
import { guideLocked } from '../../logic/premium';
import { reviewLabel } from '../../logic/text';
import { useFamily } from '../../state/FamilyContext';
import { AppText, Banner, Card, Screen, SearchField } from '../../components/ui';
import { preferAgeItems } from '../../logic/age';
import { sundayOnOrBefore } from '../../logic/plan';

export default function ParentScreen() {
  const { isPremium, ageBand, family } = useFamily();
  const [query, setQuery] = useState('');
  const access = family?.contentAccess ?? 'age-matched';
  const date = family?.previewDate ?? localIso();
  const cycle = resolveCycle(family ? familyYear(family) : 'auto', date);
  const year = yearByCycle(cycle);
  const sunday = sundayOnOrBefore(year.sundays, date) ?? year.sundays[0] ?? null;
  const list = preferAgeItems(guides, ageBand, access, (guide) => String(guide.index)).filter((guide) => {
    const blob = `${guide.title} ${guide.topic}`.toLowerCase();
    return !query.trim() || blob.includes(query.trim().toLowerCase());
  });
  const mass = sunday ? massCompanions.find((item) => item.ageGroup === ageBand && item.sundayId === sunday.id && item.yearCycle === cycle) : null;
  const seasonPractice = preferAgeItems(
    seasons.filter((season) => season.ageGroup),
    ageBand,
    access,
    (season) => season.season,
  );

  return (
    <Screen title="Parent Hub" kicker={`Ages ${ageBand} · cycle ${cycle}`}>
      <YearSwitcher />
      <Banner text="Guidance here is for parents. It does not replace a priest, catechist, or other trusted adviser. Nothing on this tab is a conversation for children. Age pages coach differently; they do not change the Church’s teaching." />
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
          <AppText variant="label">{reviewLabel(mass.reviewStatus)}</AppText>
        </Card>
      ) : null}
      {seasonPractice.map((season) => (
        <Card key={season.id} onPress={() => router.push({ pathname: '/programme/[id]', params: { id: season.id } })}>
          <AppText variant="label">Season practice</AppText>
          <AppText variant="heading">{season.title}</AppText>
          <AppText variant="small">{reviewLabel(season.reviewStatus)}</AppText>
        </Card>
      ))}
      <SearchField value={query} onChangeText={setQuery} placeholder="Search parent guides" />
      {list.length === 0 ? <AppText>No guide matches that search.</AppText> : null}
      {list.map((guide) => (
        <Card key={guide.id} onPress={() => router.push({ pathname: '/guide/[id]', params: { id: guide.id } })}>
          <AppText variant="label">{guide.topic}</AppText>
          <AppText variant="heading">{guide.title}</AppText>
          <AppText variant="small">{reviewLabel(guide.reviewStatus)}{guideLocked(guide.index, isPremium) ? ' · Premium' : ''}</AppText>
        </Card>
      ))}
    </Screen>
  );
}
