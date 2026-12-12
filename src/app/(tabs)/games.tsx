import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { ChildSwitcher } from '../../components/ChildSwitcher';
import { useParentGate } from '../../features/ParentGate';
import { previewNeedsParent } from '../../logic/ageScope';
import { AppText, Card, Chip, LockDot, Screen, SearchField } from '../../components/ui';
import { quizzes } from '../../content/catalog';
import { AGE_BANDS, type AgeBand } from '../../content/types';
import { AGE_LABELS } from '../../logic/age';
import { itemMatchesAge } from '../../logic/age';
import { activeChild } from '../../logic/family';
import { quizLocked } from '../../logic/premium';
import { useFamily } from '../../state/FamilyContext';
import { gameLineup, gamesBlurb } from '../../logic/lineup';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '../../theme/ThemeContext';
import { colors } from '../../theme/tokens';

const ICON = { saints: 'account-group-outline', bible: 'book-open-page-variant-outline', puzzle: 'puzzle-outline', colour: 'palette-outline' } as const;

export default function GamesScreen() {
  const { ageBand, family, isPremium, progressFor } = useFamily();
  const { requireParent } = useParentGate();
  const access = family?.contentAccess ?? 'age-matched';
  const child = family ? activeChild(family) : null;
  const [browse, setBrowse] = useState<AgeBand>(ageBand);
  const [query, setQuery] = useState('');
  const [seenAge, setSeenAge] = useState<AgeBand>(ageBand);
  if (seenAge !== ageBand) {
    setSeenAge(ageBand);
    setBrowse(ageBand);
  }

  // Age chips preview another band; they never change the child's saved age group.
  const chooseAge = async (band: AgeBand) => {
    if (!previewNeedsParent(ageBand, band) || (await requireParent())) setBrowse(band);
  };

  const features = gameLineup(browse);
  const searching = query.trim().length > 0;
  const list = quizzes
    .filter((quiz) => itemMatchesAge({ ageGroup: quiz.ageGroup }, browse, access))
    .filter((quiz) => !searching || `${quiz.title} ${quiz.theme}`.toLowerCase().includes(query.trim().toLowerCase()));
  const completed = (id: string) => progressFor('quiz', id)?.status === 'completed';

  return (
    <Screen title="Games" kicker={child ? `${child.displayName} · ${AGE_LABELS[browse]}` : AGE_LABELS[browse]}>
      {/* BUG_CF_008: search sits at the top and its results appear right under it, above the keyboard. */}
      <SearchField testID="games-search" value={query} onChangeText={setQuery} placeholder="Search quizzes" />
      <ChildSwitcher />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {AGE_BANDS.map((band) => (
          <Chip key={band} label={AGE_LABELS[band]} selected={browse === band} onPress={() => void chooseAge(band)} />
        ))}
      </View>
      {searching ? <QuizList list={list} isPremium={isPremium} completed={completed} /> : null}
      {searching ? null : <AppText variant="small">{gamesBlurb(browse, list.length)}</AppText>}
      {!searching && (browse === '12-14' || browse === '15-18') ? (
        <View style={{ gap: 10 }}>
          <Card onPress={() => router.push('/sparring')}>
            <AppText variant="heading">Faith sparring</AppText>
            <AppText variant="small">A friend texts a tough question. How would you answer?</AppText>
          </Card>
          <Card onPress={() => router.push('/compass')}>
            <AppText variant="heading">What would a young saint do?</AppText>
            <AppText variant="small">90-second real-life dilemmas</AppText>
          </Card>
        </View>
      ) : null}
      {searching ? null : (
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
        {features.map((feature) => {
          return (
            <Pressable
              key={feature.kind}
              accessibilityRole="button"
              accessibilityLabel={`${feature.title}. ${feature.subtitle}`}
              onPress={() => (feature.kind === 'colouring' ? router.push('/quiet-pages') : router.push({ pathname: '/game/[kind]', params: { kind: feature.kind } }))}
              style={({ pressed }) => ({
                width: '48%',
                flexGrow: 1,
                flexBasis: '46%',
                backgroundColor: colors.surface,
                borderRadius: 20,
                overflow: 'hidden',
                shadowColor: '#1B2A4A',
                shadowOpacity: 0.06,
                shadowRadius: 14,
                shadowOffset: { width: 0, height: 4 },
                borderWidth: 1,
                borderColor: colors.line,
                opacity: pressed ? 0.94 : 1,
              })}
            >
              <View style={{ paddingHorizontal: 14, paddingTop: 14 }}>
                <View style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: colors.goldSoft, alignItems: 'center', justifyContent: 'center' }}>
                  <MaterialCommunityIcons name={ICON[feature.art]} size={22} color={colors.gold} />
                </View>
              </View>
              <View style={{ padding: 12, gap: 4, minHeight: 84 }}>
                <AppText variant="heading" style={{ fontSize: 16 }}>
                  {feature.title}
                </AppText>
                <AppText variant="small">{feature.subtitle}</AppText>
              </View>
            </Pressable>
          );
        })}
      </View>
      )}
      {searching ? null : (
        <>
          <AppText variant="heading">Quizzes</AppText>
          <QuizList list={list} isPremium={isPremium} completed={completed} />
        </>
      )}
    </Screen>
  );
}

function QuizList({
  list,
  isPremium,
  completed,
}: {
  list: typeof quizzes;
  isPremium: boolean;
  completed: (id: string) => boolean;
}) {
  const { palette } = useTheme();
  if (list.length === 0) return <AppText>No quiz for this age matches that search.</AppText>;
  return (
    <>
      {list.map((quiz) => {
        const locked = quizLocked(quiz.order, isPremium);
        const done = !locked && completed(quiz.id);
        return (
          <Card key={quiz.id} onPress={() => router.push({ pathname: '/quiz/[id]', params: { id: quiz.id } })}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <AppText variant="heading" style={{ flex: 1 }}>
                {quiz.title.replace(/^Quiz:\s*/i, '')}
              </AppText>
              {locked ? <LockDot /> : null}
              {done ? <Ionicons name="checkmark-circle" size={20} color={palette.sage} accessibilityLabel="Completed" /> : null}
            </View>
            <AppText variant="small">{done ? quiz.theme + ' · Completed' : quiz.theme}</AppText>
          </Card>
        );
      })}
    </>
  );
}
