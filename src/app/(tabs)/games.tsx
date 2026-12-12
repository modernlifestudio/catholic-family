import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { ListScreen } from '../../components/ListScreen';
import { useParentGate } from '../../features/ParentGate';
import { previewNeedsParent } from '../../logic/ageScope';
import { AppText, Card, Chip, ListGroup, ListRow, LockDot, SearchField } from '../../components/ui';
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
import { radius } from '../../theme/tokens';

const ICON = { saints: 'account-group-outline', bible: 'book-open-page-variant-outline', puzzle: 'puzzle-outline', colour: 'palette-outline' } as const;

export default function GamesScreen() {
  const { ageBand, family, isPremium, progressFor } = useFamily();
  const { requireParent } = useParentGate();
  const { palette, kid } = useTheme();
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

  const header = (
    <>
      <SearchField testID="games-search" value={query} onChangeText={setQuery} placeholder="Search quizzes" />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {AGE_BANDS.map((band) => (
          <Chip key={band} label={AGE_LABELS[band]} selected={browse === band} onPress={() => void chooseAge(band)} />
        ))}
      </View>
      {searching ? null : (
        <>
          <AppText variant="small">{gamesBlurb(browse, list.length)}</AppText>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
            {features.map((feature) => (
              <Pressable
                key={feature.kind}
                accessibilityRole="button"
                accessibilityLabel={feature.title + '. ' + feature.subtitle}
                onPress={() => (feature.kind === 'colouring' ? router.push('/quiet-pages') : router.push({ pathname: '/game/[kind]', params: { kind: feature.kind } }))}
                style={({ pressed }) => ({
                  width: '47%',
                  flexGrow: 1,
                  minHeight: kid ? 150 : 132,
                  backgroundColor: pressed ? palette.surfaceAlt : palette.surface,
                  borderRadius: radius.md,
                  borderWidth: 1,
                  borderColor: palette.line,
                  padding: 14,
                  gap: 8,
                })}
              >
                <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: palette.goldSoft, alignItems: 'center', justifyContent: 'center' }}>
                  <MaterialCommunityIcons name={ICON[feature.art]} size={24} color={palette.gold} />
                </View>
                <AppText variant="heading">{feature.title}</AppText>
                <AppText variant="small">{feature.subtitle}</AppText>
              </Pressable>
            ))}
          </View>
          {browse === '2-4' || browse === '5-7' ? (
            <ListGroup title="For little ones">
              <ListRow icon="images-outline" title="Picture play" body="Big pictures, few words" onPress={() => router.push('/picture-play')} />
            </ListGroup>
          ) : null}
          {browse === '12-14' || browse === '15-18' ? (
            <ListGroup title="For teens">
              <ListRow title="Faith sparring" body="A friend texts a tough question. How would you answer?" onPress={() => router.push('/sparring')} />
              <ListRow title="What would a young saint do?" body="Real-life dilemmas, 90 seconds each" onPress={() => router.push('/compass')} />
              <ListRow title="Big Questions" body="Faith, science, suffering, the Church and more" onPress={() => router.push('/big-questions')} />
              <ListRow title="Lectio Divina" body="Read, reflect, pray and rest with the Gospel" onPress={() => router.push('/lectio')} />
            </ListGroup>
          ) : null}
          <ListGroup title="Learn">
            <ListRow title="Bible stories" body="Read together, or tap Listen" onPress={() => router.push('/library/stories')} />
            <ListRow title="Saints" body="By month, theme, and UK and Ireland" onPress={() => router.push('/saints')} />
          </ListGroup>
          <AppText variant="heading" accessibilityRole="header">Quizzes</AppText>
        </>
      )}
    </>
  );
  return (
    <ListScreen
      title="Play & Learn"
      kicker={child ? child.displayName + ' · ' + AGE_LABELS[browse] : AGE_LABELS[browse]}
      header={header}
      data={list}
      keyOf={(quiz) => quiz.id}
      renderItem={(quiz) => {
        const locked = quizLocked(quiz.order, isPremium);
        const done = !locked && completed(quiz.id);
        return (
          <Card accessibilityLabel={quiz.title.replace(/^Quiz:\s*/i, '') + (done ? ', completed' : '')} onPress={() => router.push({ pathname: '/quiz/[id]', params: { id: quiz.id } })}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <AppText variant="heading" style={{ flex: 1 }}>{quiz.title.replace(/^Quiz:\s*/i, '')}</AppText>
              {locked ? <LockDot /> : null}
              {done ? <Ionicons name="checkmark-circle" size={22} color={palette.success} accessibilityLabel="Completed" /> : null}
            </View>
            <AppText variant="small">{quiz.theme}</AppText>
          </Card>
        );
      }}
      empty={<AppText>No quiz for this age matches that search.</AppText>}
    />
  );
}
