import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { View } from 'react-native';
import { AppText, Card, Chip, LockDot, Screen, SearchField } from '../../components/ui';
import { guides, massCompanions, prayers, printables, quizzes, resolveCycle, saints, storyCards, STORY_FILTERS } from '../../content/catalog';
import { itemMatchesAge, preferAgeItems } from '../../logic/age';
import { localIso } from '../../logic/dates';
import { familyYear } from '../../logic/family';
import { reviewLabel } from '../../logic/text';
import {
  gameLocked,
  guideLocked,
  prayerLocked,
  massLocked,
  printableLocked,
  quizLocked,
  saintBodyLocked,
  storyLocked,
} from '../../logic/premium';
import { useFamily } from '../../state/FamilyContext';

const GAME_KINDS = [
  { id: 'who-am-i', title: 'Who am I?', body: 'Clues use only the saints roster: role, feast date, and patronage.' },
  { id: 'memory', title: 'Memory cards', body: 'Match a saint’s name to the patronage listed in the roster.' },
  { id: 'order', title: 'Bible story order', body: 'Restore the weekly order from the Bible story roster.' },
  { id: 'match', title: 'Saint matching', body: 'Pair saints with the patronage stored beside them.' },
  { id: 'calendar', title: 'Liturgical challenge', body: 'Questions drawn from liturgical quizzes in the library.' },
  { id: 'symbols', title: 'Symbol cards', body: 'Quiz prompts about church objects, sacraments, and colours.' },
  { id: 'virtue', title: 'Virtue challenge', body: 'Practise the virtue lesson already in this week’s plan.' },
];

export default function LibraryScreen() {
  const { kind } = useLocalSearchParams<{ kind: string }>();
  const { ageBand, family, isPremium } = useFamily();
  const access = family?.contentAccess ?? 'age-matched';
  const date = family?.previewDate ?? localIso();
  const cycle = resolveCycle(family ? familyYear(family) : 'auto', date);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const [shelf, setShelf] = useState('All');
  const needle = query.trim().toLowerCase();

  const title =
    kind === 'saints'
      ? 'Saints'
      : kind === 'prayers'
        ? 'Prayers'
        : kind === 'games'
          ? 'Games and quizzes'
          : kind === 'printables'
            ? 'Printables'
      : kind === 'guides'
        ? 'Parent guides'
        : kind === 'mass'
          ? 'Sunday Mass'
          : 'Stories';

  const shelves = useMemo(() => ['All', ...new Set(prayers.map((prayer) => prayer.shelf))], []);

  return (
    <Screen back title={title} kicker={access === 'age-matched' ? `Ages ${ageBand}` : 'All ages'}>
      <SearchField value={query} onChangeText={setQuery} placeholder={`Search ${title.toLowerCase()}`} />
      {kind === 'stories' ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {STORY_FILTERS.map((item) => (
            <Chip key={item.id} label={item.label} selected={filter === item.id} onPress={() => setFilter(item.id)} />
          ))}
        </View>
      ) : null}
      {kind === 'prayers' ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {shelves.map((item) => (
            <Chip key={item} label={item} selected={shelf === item} onPress={() => setShelf(item)} />
          ))}
        </View>
      ) : null}

      {kind === 'stories'
        ? storyCards()
            .filter((card) => itemMatchesAge({ ageGroup: card.ageGroup }, ageBand, access))
            .filter((card) => filter === 'all' || card.category === filter)
            .filter((card) => !needle || `${card.title} ${card.subtitle}`.toLowerCase().includes(needle))
            .map((card) => {
              const locked = card.kind === 'virtue' ? storyLocked(card.weekNumber, isPremium) : storyLocked(card.weekNumber, isPremium);
              return (
                <Card key={card.key} onPress={() => openStory(card.kind, card.id)}>
                  <RowTitle title={card.title} locked={locked} />
                  <AppText variant="small">
                    {card.subtitle} · ages {card.ageGroup}
                  </AppText>
                </Card>
              );
            })
        : null}

      {kind === 'saints'
        ? saints
            .filter((saint) => !needle || `${saint.name} ${saint.role} ${saint.patronage.join(' ')}`.toLowerCase().includes(needle))
            .map((saint) => (
              <Card key={saint.id} onPress={() => router.push({ pathname: '/saint/[id]', params: { id: saint.id } })}>
                <RowTitle title={saint.name} locked={saintBodyLocked({ weekNumber: saint.master?.weekNumber ?? null, isSaintOfDay: false, isPremium })} />
                <AppText variant="small">
                  {saint.feastDate} · {saint.role || 'See the roster entry'}
                </AppText>
              </Card>
            ))
        : null}

      {kind === 'prayers'
        ? prayers
            .filter((prayer) => itemMatchesAge({ ages: prayer.ages }, ageBand, access))
            .filter((prayer) => shelf === 'All' || prayer.shelf === shelf)
            .filter((prayer) => !needle || prayer.title.toLowerCase().includes(needle))
            .map((prayer) => (
              <Card key={prayer.id} onPress={() => router.push({ pathname: '/prayer/[id]', params: { id: prayer.id } })}>
                <RowTitle title={prayer.title} locked={prayerLocked(prayer.id, isPremium)} />
                <AppText variant="small">{prayer.shelf} · traditional prayer</AppText>
              </Card>
            ))
        : null}

      {kind === 'printables'
        ? preferAgeItems(printables, ageBand, access, (item) => String(item.weekNumber))
            .filter((item) => !needle || item.title.toLowerCase().includes(needle))
            .map((item) => (
              <Card key={item.id} onPress={() => router.push({ pathname: '/printable/[id]', params: { id: item.id } })}>
                <RowTitle title={item.title} locked={printableLocked(item.weekNumber, isPremium)} />
                <AppText variant="small">
                  Week {item.weekNumber} · {item.ageGroup ? `ages ${item.ageGroup}` : 'shared outline'} · {reviewLabel(item.reviewStatus)}
                </AppText>
              </Card>
            ))
        : null}

      {kind === 'guides'
        ? preferAgeItems(guides, ageBand, access, (guide) => String(guide.index))
            .filter((guide) => !needle || `${guide.title} ${guide.topic}`.toLowerCase().includes(needle))
            .map((guide) => (
              <Card key={guide.id} onPress={() => router.push({ pathname: '/guide/[id]', params: { id: guide.id } })}>
                <RowTitle title={guide.title} locked={guideLocked(guide.index, isPremium)} />
                <AppText variant="small">
                  {guide.topic} · {guide.ageGroup ? `ages ${guide.ageGroup}` : 'shared'} · {reviewLabel(guide.reviewStatus)}
                </AppText>
              </Card>
            ))
        : null}

      {kind === 'mass'
        ? massCompanions
            .filter((item) => item.yearCycle === cycle && itemMatchesAge({ ageGroup: item.ageGroup }, ageBand, access))
            .filter((item) => !needle || `${item.title} ${item.scriptureRefs.join(' ')}`.toLowerCase().includes(needle))
            .map((item) => (
              <Card key={item.id} onPress={() => router.push({ pathname: '/gospel/[id]', params: { id: item.id } })}>
                <RowTitle title={item.title} locked={massLocked({ season: item.season, sundayId: item.sundayId, isPremium })} />
                <AppText variant="small">
                  {item.date} · Lectionary {item.lectionary ?? '—'} · {item.scriptureRefs.join(' · ')}
                </AppText>
                <AppText variant="label">{reviewLabel(item.reviewStatus)}</AppText>
              </Card>
            ))
        : null}

      {kind === 'games' ? (
        <>
          {GAME_KINDS.map((game) => (
            <Card key={game.id} onPress={() => router.push({ pathname: '/game/[kind]', params: { kind: game.id } })}>
              <RowTitle title={game.title} locked={gameLocked(game.id, isPremium)} />
              <AppText variant="small">{game.body}</AppText>
            </Card>
          ))}
          <AppText variant="heading">Quizzes for ages {ageBand}</AppText>
          {quizzes
            .filter((quiz) => itemMatchesAge({ ageGroup: quiz.ageGroup }, ageBand, access))
            .filter((quiz) => !needle || `${quiz.title} ${quiz.theme}`.toLowerCase().includes(needle))
            .map((quiz) => (
              <Card key={quiz.id} onPress={() => router.push({ pathname: '/quiz/[id]', params: { id: quiz.id } })}>
                <RowTitle title={quiz.title} locked={quizLocked(quiz.order, isPremium)} />
                <AppText variant="small">{quiz.theme}</AppText>
              </Card>
            ))}
        </>
      ) : null}
    </Screen>
  );
}

function RowTitle({ title, locked }: { title: string; locked: boolean }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
      <AppText variant="heading" style={{ flex: 1 }}>
        {title}
      </AppText>
      {locked ? <LockDot /> : null}
    </View>
  );
}

function openStory(kind: string, id: string) {
  if (kind === 'bible') router.push({ pathname: '/story/[id]', params: { id } });
  else if (kind === 'saint') router.push({ pathname: '/saint/[id]', params: { id } });
  else router.push({ pathname: '/virtue/[id]', params: { id } });
}
