import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { View } from 'react-native';
import { ChildSwitcher } from '../../components/ChildSwitcher';
import { AppText, Card, Screen } from '../../components/ui';
import {
  bibleStories,
  feastActivities,
  guides,
  massCompanions,
  monthlyChallenges,
  printables,
  quizzes,
  resolveCycle,
  seasons,
} from '../../content/catalog';
import { AGE_LABELS, itemMatchesAge, preferAgeItems } from '../../logic/age';
import { localIso } from '../../logic/dates';
import { activeChild, familyYear } from '../../logic/family';
import { packKind } from '../../logic/sheets';
import { useFamily } from '../../state/FamilyContext';
import { tiles } from '../../theme/tokens';

export default function ResourcesScreen() {
  const { family, ageBand } = useFamily();
  const access = family?.contentAccess ?? 'age-matched';
  const date = family?.previewDate ?? localIso();
  const cycle = resolveCycle(family ? familyYear(family) : 'auto', date);
  const child = family ? activeChild(family) : null;
  const printableCount = preferAgeItems(printables, ageBand, access, (item) => String(item.weekNumber)).length;
  const feastCount = preferAgeItems(feastActivities, ageBand, access, (item) => item.feastId).length;
  const guideCount = preferAgeItems(guides, ageBand, access, (item) => String(item.index)).length;
  const quizCount = quizzes.filter((quiz) => itemMatchesAge({ ageGroup: quiz.ageGroup }, ageBand, access)).length;
  const storyCount = bibleStories.filter((story) => story.kind === 'bible-story' && itemMatchesAge({ ageGroup: story.ageGroup }, ageBand, access)).length;
  const massCount = massCompanions.filter((item) => item.yearCycle === cycle && itemMatchesAge({ ageGroup: item.ageGroup }, ageBand, access)).length;
  const seasonCount = preferAgeItems(
    seasons.filter((season) => season.ageGroup),
    ageBand,
    access,
    (season) => season.season,
  ).length;
  const monthCount = preferAgeItems(
    monthlyChallenges.filter((item) => !item.yearCycle || item.yearCycle === cycle),
    ageBand,
    access,
    (item) => `${item.year}-${item.month}`,
  ).length;

  const rows = [
    { title: 'Printable activities', body: `${printableCount} ${packKind(ageBand) === 'colouring' ? 'colouring packs' : packKind(ageBand) === 'trace' ? 'trace packs' : packKind(ageBand) === 'puzzle' ? 'puzzle sheets' : packKind(ageBand) === 'exam' ? 'worksheets' : 'prayer journals'} for ${AGE_LABELS[ageBand]}`, tint: tiles.printables, icon: 'printer' as const, href: '/library/printables' },
    { title: 'Feast-day activities', body: `${feastCount} celebrations for ${AGE_LABELS[ageBand]}`, tint: tiles.saint, icon: 'candle' as const, href: '/library/feasts' },
    { title: 'Parent guides', body: `${guideCount} age-by-age conversations`, tint: tiles.parent, icon: 'account-heart' as const, href: '/(tabs)/parent' },
    { title: 'Games and quizzes', body: `${quizCount} quizzes for ${AGE_LABELS[ageBand]}`, tint: tiles.games, icon: 'gamepad-variant' as const, href: '/(tabs)/games' },
    { title: 'Bible stories', body: `${storyCount} stories for ${AGE_LABELS[ageBand]}`, tint: '#3E6B4F', icon: 'book-open-variant' as const, href: '/library/stories' },
    { title: 'Saints', body: 'The household calendar of the saints', tint: tiles.saint, icon: 'church' as const, href: '/library/saints' },
    { title: 'Sunday Mass', body: `${massCount} companions · Sunday cycle ${cycle}`, tint: tiles.calendar, icon: 'cross' as const, href: '/library/mass' },
    { title: 'Why do we do that?', body: 'The Mass and the Rosary explained, moment by moment', tint: tiles.calendar, icon: 'help-circle-outline' as const, href: '/decoder' },
    ...(ageBand === '12-14' || ageBand === '15-18'
      ? [
          { title: 'Faith sparring', body: 'Practise answering tough questions from friends', tint: tiles.games, icon: 'message-text-outline' as const, href: '/sparring' },
          { title: 'What would a young saint do?', body: 'Real-life dilemmas and young saints', tint: tiles.saint, icon: 'compass-outline' as const, href: '/compass' },
        ]
      : []),
    { title: 'Liturgical calendar', body: 'Month, memorial, and the day’s readings', tint: tiles.calendar, icon: 'calendar-month' as const, href: '/(tabs)/calendar' },
    { title: 'Seasons at home', body: `${seasonCount} practices for ${AGE_LABELS[ageBand]}`, tint: '#8C6A32', icon: 'weather-sunset' as const, href: '/(tabs)/discover' },
    { title: 'Monthly challenges', body: `${monthCount} months in cycle ${cycle}`, tint: tiles.prayers, icon: 'star-four-points' as const, href: '/(tabs)/calendar' },
  ];

  return (
    <Screen title="Resources" kicker={child ? `${child.displayName} · ${AGE_LABELS[ageBand]}` : AGE_LABELS[ageBand]}>
      <ChildSwitcher />
      <AppText variant="small">
        Printables, feast days, parent guides, and games follow the child you have open. Sunday cycle {cycle}.
      </AppText>
      {rows.map((row) => (
        <Card key={row.title} onPress={() => router.push(row.href as never)}>
          <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
            <View
              style={{
                width: 52,
                height: 52,
                borderRadius: 16,
                backgroundColor: row.tint,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <MaterialCommunityIcons name={row.icon} size={26} color="#ffffff" />
            </View>
            <View style={{ flex: 1 }}>
              <AppText variant="heading">{row.title}</AppText>
              <AppText variant="small">{row.body}</AppText>
            </View>
          </View>
        </Card>
      ))}
    </Screen>
  );
}
