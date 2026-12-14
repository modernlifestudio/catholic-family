import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { ListScreen } from '../../components/ListScreen';
import { ShowingFor } from '../../components/AgeBar';
import { AppText, Card, ListGroup, ListRow, LockDot, SearchField } from '../../components/ui';
import { quizzes } from '../../content/catalog';
import type { AgeBand } from '../../content/types';
import { AGE_LABELS } from '../../logic/age';
import { itemMatchesAge } from '../../logic/age';
import { activeChild } from '../../logic/family';
import { extraLocked, gameLocked, gameOfDay, quizLocked } from '../../logic/premium';
import { quizOfDayId } from '../../logic/daily';
import { localIso } from '../../logic/dates';
import { useFamily } from '../../state/FamilyContext';
import { gameLineup, gamesBlurb } from '../../logic/lineup';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '../../theme/ThemeContext';
import { radius } from '../../theme/tokens';

/** Build 22: each extra's route, written once. */
const EXTRA = { picture: '/picture-play', sparring: '/sparring', compass: '/compass', big: '/big-questions', lectio: '/lectio' } as const;

const ICON = { saints: 'account-group-outline', bible: 'book-open-page-variant-outline', puzzle: 'puzzle-outline', colour: 'palette-outline' } as const;

export default function GamesScreen() {
  const { ageBand, family, isPremium, progressFor } = useFamily();
  const { palette, kid } = useTheme();
  const access = family?.contentAccess ?? 'age-matched';
  const child = family ? activeChild(family) : null;
  // Build 18: one age everywhere. The age bar changes it for the whole app in one tap.
  const browse: AgeBand = ageBand;
  const [query, setQuery] = useState('');
  const date = family?.previewDate ?? localIso();
  const todaysGame = gameOfDay(browse, date);
  const todaysQuiz = quizOfDayId(browse, date);
  const extra = (path: string) => extraLocked(path, isPremium, family?.tasted);
  const extraBody = (body: string, path: string) => (!isPremium && !extra(path) ? body + ' · 1 free try' : body);

  const features = gameLineup(browse);
  const searching = query.trim().length > 0;
  const list = quizzes
    .filter((quiz) => itemMatchesAge({ ageGroup: quiz.ageGroup }, browse, access))
    .filter((quiz) => !searching || `${quiz.title} ${quiz.theme}`.toLowerCase().includes(query.trim().toLowerCase()));
  const completed = (id: string) => progressFor('quiz', id)?.status === 'completed';

  const header = (
    <>
      <ShowingFor />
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
                {feature.kind === 'colouring' ? (
                  isPremium ? null : <AppText variant="label" color={palette.sage}>3 pages free today</AppText>
                ) : gameLocked(feature.kind, isPremium, browse, date) ? <LockDot /> : <AppText variant="label" color={palette.sage}>{!isPremium && feature.kind === todaysGame ? 'Today’s free game' : 'Free to play'}</AppText>}
              </Pressable>
            ))}
          </View>
          {browse === '2-4' || browse === '5-7' ? (
            <ListGroup title="For little ones">
              <ListRow icon="images-outline" title="Picture play" body={extraBody('Big pictures, few words', EXTRA.picture)} locked={extra(EXTRA.picture)} onPress={() => router.push(EXTRA.picture)} />
            </ListGroup>
          ) : null}
          {browse === '12-14' || browse === '15-18' ? (
            <ListGroup title="For teens">
              <ListRow title="Faith sparring" body={extraBody('A friend texts a tough question. How would you answer?', EXTRA.sparring)} locked={extra(EXTRA.sparring)} onPress={() => router.push(EXTRA.sparring)} />
              <ListRow title="What would a young saint do?" body={extraBody('Real-life dilemmas, 90 seconds each', EXTRA.compass)} locked={extra(EXTRA.compass)} onPress={() => router.push(EXTRA.compass)} />
              <ListRow title="Big Questions" body={extraBody('Faith, science, suffering, the Church and more', EXTRA.big)} locked={extra(EXTRA.big)} onPress={() => router.push(EXTRA.big)} />
              <ListRow title="Lectio Divina" body={extraBody('Read, reflect, pray and rest with the Gospel', EXTRA.lectio)} locked={extra(EXTRA.lectio)} onPress={() => router.push(EXTRA.lectio)} />
            </ListGroup>
          ) : null}
          <AppText variant="heading" accessibilityRole="header">Quizzes</AppText>
          <SearchField testID="games-search" value={query} onChangeText={setQuery} placeholder="Search quizzes" />
        </>
      )}
    </>
  );
  return (
    <ListScreen
      back
      title="Play Games"
      kicker={child ? child.displayName + ' · ' + AGE_LABELS[browse] : AGE_LABELS[browse]}
      header={header}
      data={list}
      keyOf={(quiz) => quiz.id}
      renderItem={(quiz) => {
        const isTodays = quiz.id === todaysQuiz;
        const locked = quizLocked(quiz.order, isPremium, isTodays);
        const done = !locked && completed(quiz.id);
        return (
          <Card accessibilityLabel={quiz.title.replace(/^Quiz:\s*/i, '') + (done ? ', completed' : '')} onPress={() => router.push({ pathname: '/quiz/[id]', params: { id: quiz.id } })}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <AppText variant="heading" style={{ flex: 1 }}>{quiz.title.replace(/^Quiz:\s*/i, '')}</AppText>
              {locked ? <LockDot /> : null}
              {done ? <Ionicons name="checkmark-circle" size={22} color={palette.success} accessibilityLabel="Completed" /> : null}
            </View>
            <AppText variant="small">{quiz.theme}</AppText>
            {!isPremium && isTodays ? <AppText variant="label" color={palette.sage}>Today’s free quiz</AppText> : null}
          </Card>
        );
      }}
      empty={<AppText>No quiz for this age matches that search.</AppText>}
    />
  );
}
