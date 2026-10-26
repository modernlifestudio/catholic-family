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
import { gameLineup, gamesBlurb } from '../../logic/lineup';
import { art } from '../../theme/art';
import { colors } from '../../theme/tokens';

const ART = { saints: art.saints, bible: art.bible, puzzle: art.puzzle, colour: art.colour } as const;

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

  const features = gameLineup(browse);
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
      <AppText variant="small">{gamesBlurb(browse, list.length)}</AppText>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
        {features.map((feature) => {
          return (
            <Pressable
              key={feature.kind}
              accessibilityRole="button"
              accessibilityLabel={`${feature.title}. ${feature.subtitle}`}
              onPress={() => router.push({ pathname: '/game/[kind]', params: { kind: feature.kind } })}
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
              <Image source={ART[feature.art]} style={{ width: '100%', height: 120 }} resizeMode="cover" />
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
