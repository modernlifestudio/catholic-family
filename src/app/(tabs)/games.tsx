import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Image, Pressable, View } from 'react-native';
import { ChildSwitcher } from '../../components/ChildSwitcher';
import { AppText, Card, Chip, LockDot, Screen, SearchField } from '../../components/ui';
import { quizzes } from '../../content/catalog';
import { AGE_BANDS, type AgeBand } from '../../content/types';
import { AGE_LABELS } from '../../logic/age';
import { itemMatchesAge } from '../../logic/age';
import { activeChild } from '../../logic/family';
import { quizLocked } from '../../logic/premium';
import { useFamily } from '../../state/FamilyContext';
import { art } from '../../theme/art';
import { colors } from '../../theme/tokens';

const FEATURES: {
  title: string;
  subtitle: string;
  image: number;
  kind: string;
  youngKind?: string;
}[] = [
  { title: 'Saints Match', subtitle: 'Pair each saint with a care they are known for', image: art.saints, kind: 'match' },
  { title: 'Bible Quiz', subtitle: 'Put the Bible stories back in order', image: art.bible, kind: 'bible' },
  { title: 'Faith Puzzles', subtitle: 'Unscramble a saint’s name', image: art.puzzle, kind: 'puzzle', youngKind: 'who-am-i' },
  { title: 'Colouring Fun', subtitle: 'Colour a cross, then keep the prayer', image: art.colour, kind: 'colouring' },
];

export default function GamesScreen() {
  const { ageBand, family, isPremium, updateChild } = useFamily();
  const access = family?.contentAccess ?? 'age-matched';
  const child = family ? activeChild(family) : null;
  const [browse, setBrowse] = useState<AgeBand>(ageBand);
  const [query, setQuery] = useState('');
  useEffect(() => setBrowse(ageBand), [ageBand]);

  const chooseAge = (band: AgeBand) => {
    setBrowse(band);
    if (child) updateChild(child.id, child.displayName, band);
  };

  const young = browse === '2-4' || browse === '5-7';
  const list = quizzes
    .filter((quiz) => itemMatchesAge({ ageGroup: quiz.ageGroup }, browse, access))
    .filter((quiz) => !query.trim() || `${quiz.title} ${quiz.theme}`.toLowerCase().includes(query.trim().toLowerCase()));

  return (
    <Screen title="Games" kicker={child ? `${child.displayName} · ${AGE_LABELS[browse]}` : AGE_LABELS[browse]}>
      <ChildSwitcher />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {AGE_BANDS.map((band) => (
          <Chip key={band} label={AGE_LABELS[band]} selected={browse === band} onPress={() => chooseAge(band)} />
        ))}
      </View>
      <AppText variant="small">
        {list.length} quizzes for {AGE_LABELS[browse]}, plus matching, story order, puzzles, and colouring.
      </AppText>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
        {FEATURES.map((feature) => {
          const kind = young && feature.youngKind ? feature.youngKind : feature.kind;
          const subtitle = kind === 'who-am-i' ? 'Guess the saint from feast-day clues' : feature.subtitle;
          return (
            <Pressable
              key={feature.title}
              accessibilityRole="button"
              accessibilityLabel={`${feature.title}. ${subtitle}`}
              onPress={() => router.push({ pathname: '/game/[kind]', params: { kind } })}
              style={({ pressed }) => ({
                width: '48%',
                flexGrow: 1,
                flexBasis: '46%',
                backgroundColor: colors.surface,
                borderRadius: 22,
                overflow: 'hidden',
                borderWidth: 1,
                borderColor: colors.line,
                opacity: pressed ? 0.94 : 1,
              })}
            >
              <Image source={feature.image} style={{ width: '100%', height: 120 }} resizeMode="cover" />
              <View style={{ padding: 12, gap: 4, minHeight: 84 }}>
                <AppText variant="heading" style={{ fontSize: 16 }}>
                  {feature.title}
                </AppText>
                <AppText variant="small">{subtitle}</AppText>
              </View>
            </Pressable>
          );
        })}
      </View>
      <SearchField value={query} onChangeText={setQuery} placeholder="Search quizzes" />
      {list.length === 0 ? <AppText>No quiz for this age matches that search.</AppText> : null}
      {list.map((quiz) => {
        const locked = quizLocked(quiz.order, isPremium);
        return (
          <Card key={quiz.id} onPress={() => router.push({ pathname: '/quiz/[id]', params: { id: quiz.id } })}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <AppText variant="heading" style={{ flex: 1 }}>
                {quiz.title.replace(/^Quiz:\s*/i, '')}
              </AppText>
              {locked ? <LockDot /> : null}
            </View>
            <AppText variant="small">{quiz.theme}</AppText>
          </Card>
        );
      })}
    </Screen>
  );
}
