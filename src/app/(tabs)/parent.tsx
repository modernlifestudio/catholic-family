import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { ChildSwitcher } from '../../components/ChildSwitcher';
import { useParentGate } from '../../features/ParentGate';
import { previewNeedsParent } from '../../logic/ageScope';
import { YearSwitcher } from '../../components/YearSwitcher';
import { guides, massCompanions, resolveCycle, seasons, yearByCycle } from '../../content/catalog';
import { AGE_LABELS, preferAgeItems } from '../../logic/age';
import { localIso } from '../../logic/dates';
import { activeChild, familyYear } from '../../logic/family';
import { guideLocked } from '../../logic/premium';
import { AGE_CARDS, parentStance, topicLabel } from '../../logic/present';
import { sundayOnOrBefore } from '../../logic/plan';
import { useT } from '../../i18n/useT';
import { useFamily } from '../../state/FamilyContext';
import { AppText, Banner, Card, LockDot, Screen, SearchField } from '../../components/ui';
import type { AgeBand } from '../../content/types';
import { colors } from '../../theme/tokens';

export default function ParentScreen() {
  const { isPremium, ageBand, family } = useFamily();
  const { requireParent } = useParentGate();
  const t = useT();
  const [query, setQuery] = useState('');
  const [browse, setBrowse] = useState<AgeBand>(ageBand);
  const [seenAge, setSeenAge] = useState<AgeBand>(ageBand);
  if (seenAge !== ageBand) {
    setSeenAge(ageBand);
    setBrowse(ageBand);
  }
  const access = family?.contentAccess ?? 'age-matched';
  const date = family?.previewDate ?? localIso();
  const cycle = resolveCycle(family ? familyYear(family) : 'auto', date);
  const year = yearByCycle(cycle);
  const child = family ? activeChild(family) : null;
  const sunday = sundayOnOrBefore(year.sundays, date) ?? year.sundays[0] ?? null;
  // Age chips preview another band; they never change the child's saved age group.
  const choose = async (band: AgeBand) => {
    if (!previewNeedsParent(ageBand, band) || (await requireParent())) setBrowse(band);
  };
  const list = preferAgeItems(guides, browse, access, (guide) => String(guide.index)).filter((guide) => {
    const blob = `${guide.title} ${guide.topic}`.toLowerCase();
    return !query.trim() || blob.includes(query.trim().toLowerCase());
  });
  const mass = sunday
    ? massCompanions.find((item) => item.ageGroup === browse && item.sundayId === sunday.id && item.yearCycle === cycle)
    : null;
  const seasonPractice = preferAgeItems(
    seasons.filter((season) => season.ageGroup),
    browse,
    access,
    (season) => season.season,
  );

  return (
    <Screen back title="Parent Tips" kicker={child ? `${child.displayName} · ${AGE_LABELS[browse]}` : AGE_LABELS[browse]}>
      <ChildSwitcher />
      <Banner text="These pages are for parents. They do not replace a priest, a catechist, or another trusted adviser. The Church’s teaching stays the same. The coaching changes with the child’s age." />
      <AppText variant="heading">Choose an age</AppText>
      <View style={{ gap: 10 }}>
        {AGE_CARDS.map((card) => {
          const selected = browse === card.band;
          return (
            <Pressable
              key={card.band}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              accessibilityLabel={`${card.title}. ${card.subtitle}`}
              onPress={() => void choose(card.band)}
              style={{
                minHeight: 76,
                borderRadius: 22,
                backgroundColor: selected ? colors.ink : colors.surface,
                borderWidth: 1,
                borderColor: selected ? colors.ink : colors.line,
                padding: 14,
                flexDirection: 'row',
                alignItems: 'center',
                gap: 12,
              }}
            >
              <View style={{ width: 18, height: 48, borderRadius: 9, backgroundColor: card.tint }} />
              <View style={{ flex: 1 }}>
                <AppText variant="heading" color={selected ? '#F7F1E6' : colors.ink}>
                  {card.title}
                </AppText>
                <AppText variant="small" color={selected ? '#E7D7B8' : colors.muted}>
                  {card.subtitle}
                </AppText>
              </View>
            </Pressable>
          );
        })}
      </View>
      <Card>
        <AppText variant="label">How this age is coached</AppText>
        <AppText>{parentStance(browse)}</AppText>
      </Card>
      <Card onPress={() => router.push('/coach')}>
        <AppText variant="heading">{t('coach_title')}</AppText>
        <AppText variant="small">30-second words for tricky questions, for each age</AppText>
      </Card>
      <Card onPress={() => router.push('/milestones')}>
        <AppText variant="heading">{t('milestone_title')}</AppText>
        <AppText variant="small">First Reconciliation, First Communion and Confirmation at home</AppText>
      </Card>
      <Card onPress={() => router.push('/progress')}>
        <AppText variant="heading">{t('parent_notes')}</AppText>
        <AppText variant="small">{t('parent_notes_sub')}</AppText>
      </Card>
      <Card onPress={() => router.push('/shop')}>
        <AppText variant="heading">{t('parent_shop')}</AppText>
        <AppText variant="small">{t('shop_more_body')}</AppText>
      </Card>
      <YearSwitcher />
      <Card onPress={() => router.push('/assistant')}>
        <AppText variant="label">Ask the library</AppText>
        <AppText variant="heading">Search what is already on this device</AppText>
        <AppText variant="small">Answers come from the guides and prayers stored on this iPhone.</AppText>
      </Card>
      {mass ? (
        <Card onPress={() => router.push({ pathname: '/gospel/[id]', params: { id: mass.id } })}>
          <AppText variant="label">This Sunday · {AGE_LABELS[browse]}</AppText>
          <AppText variant="heading">{mass.title.replace(/^Mass Companion:\s*/i, '')}</AppText>
          <AppText variant="small">{mass.scriptureRefs.join(' · ')}</AppText>
        </Card>
      ) : null}
      {seasonPractice.map((season) => (
        <Card key={season.id} onPress={() => router.push({ pathname: '/programme/[id]', params: { id: season.id } })}>
          <AppText variant="label">Season at home</AppText>
          <AppText variant="heading">{season.title}</AppText>
          <AppText variant="small">{season.theme}</AppText>
        </Card>
      ))}
      <SearchField value={query} onChangeText={setQuery} placeholder="Search parent guides" />
      <AppText variant="small">{list.length} guides for {AGE_LABELS[browse]}</AppText>
      {list.length === 0 ? <AppText>No guide matches that search.</AppText> : null}
      {list.map((guide) => {
        const locked = guideLocked(guide.index, isPremium);
        return (
          <Card key={guide.id} onPress={() => router.push({ pathname: '/guide/[id]', params: { id: guide.id } })}>
            <AppText variant="label">{topicLabel(guide.topic)}</AppText>
            <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
              <AppText variant="heading" style={{ flex: 1 }}>
                {guide.title.replace(/\s*\(Ages[^)]*\)\s*/i, '')}
              </AppText>
              {locked ? <LockDot /> : null}
            </View>
          </Card>
        );
      })}
    </Screen>
  );
}
