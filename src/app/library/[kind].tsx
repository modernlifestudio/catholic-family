import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { View } from 'react-native';
import { AppText, Card, Chip, LockDot, Screen, SearchField } from '../../components/ui';
import { feastActivities, guides, massCompanions, prayers, printables, quizzes, resolveCycle, saints, storyCards, STORY_FILTERS } from '../../content/catalog';
import { AGE_LABELS, itemMatchesAge, preferAgeItems } from '../../logic/age';
import { formatFeastDate, formatLong, localIso } from '../../logic/dates';
import { familyYear } from '../../logic/family';
import { displayFeastName, printableTitle, sheetKind, topicLabel } from '../../logic/present';
import { colors } from '../../theme/tokens';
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
import type { AgeBand } from '../../content/types';
import type { ContentAccess } from '../../logic/family';

const GAME_KINDS = [
  { id: 'match', title: 'Saints Match', body: 'Pair each saint with a care they are known for.' },
  { id: 'bible', title: 'Bible Quiz', body: 'Put the Bible stories back in the order this library tells them.' },
  { id: 'puzzle', title: 'Faith Puzzles', body: 'Unscramble a name from the calendar of the saints.' },
  { id: 'colouring', title: 'Colouring Fun', body: 'Colour a cross, then keep a short prayer.' },
  { id: 'who-am-i', title: 'Who am I?', body: 'Feast day, role, and patronage — nothing invented.' },
  { id: 'memory', title: 'Memory cards', body: 'Match a saint’s name to a patronage.' },
  { id: 'calendar', title: 'Church year', body: 'Questions from the liturgical quizzes for this age.' },
  { id: 'symbols', title: 'Symbol cards', body: 'Church objects, sacraments, and colours.' },
  { id: 'virtue', title: 'Virtue challenge', body: 'Practise the virtue already in this week’s plan.' },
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
  const [activity, setActivity] = useState<'All' | 'Colouring' | 'Crafts' | 'Worksheets'>('All');
  const needle = query.trim().toLowerCase();

  const title =
    kind === 'saints'
      ? 'Saints'
      : kind === 'prayers'
        ? 'Prayers'
        : kind === 'games'
          ? 'Games and quizzes'
          : kind === 'printables'
            ? 'Printable Resources'
      : kind === 'guides'
        ? 'Parent guides'
        : kind === 'feasts'
          ? 'Feast days'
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
                  {formatFeastDate(saint.feastDate)} · {saint.role || 'See the calendar entry'}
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

      {kind === 'printables' ? (
        <PrintableGrid
          ageBand={ageBand}
          access={access}
          needle={needle}
          activity={activity}
          setActivity={setActivity}
          isPremium={isPremium}
        />
      ) : null}

      {kind === 'feasts'
        ? preferAgeItems(feastActivities, ageBand, access, (feast) => feast.feastId)
            .filter((feast) => {
              const name = displayFeastName(feast.feastId, saints.find((saint) => saint.id === feast.feastId)?.name);
              return !needle || name.toLowerCase().includes(needle);
            })
            .map((feast) => {
              const name = displayFeastName(feast.feastId, saints.find((saint) => saint.id === feast.feastId)?.name);
              return (
                <Card key={feast.id} onPress={() => router.push({ pathname: '/feast/[id]', params: { id: feast.id } })}>
                  <AppText variant="heading">{name}</AppText>
                  <AppText variant="small">{formatLong(feast.feastDate)} · {AGE_LABELS[ageBand]}</AppText>
                </Card>
              );
            })
        : null}

      {kind === 'guides'
        ? preferAgeItems(guides, ageBand, access, (guide) => String(guide.index))
            .filter((guide) => !needle || `${guide.title} ${guide.topic}`.toLowerCase().includes(needle))
            .map((guide) => (
              <Card key={guide.id} onPress={() => router.push({ pathname: '/guide/[id]', params: { id: guide.id } })}>
                <RowTitle title={guide.title.replace(/\s*\(Ages[^)]*\)\s*/i, '')} locked={guideLocked(guide.index, isPremium)} />
                <AppText variant="small">{topicLabel(guide.topic)}</AppText>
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
                  {formatLong(item.date)} · Lectionary {item.lectionary ?? '—'} · {item.scriptureRefs.join(' · ')}
                </AppText>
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

function PrintableGrid({
  ageBand,
  access,
  needle,
  activity,
  setActivity,
  isPremium,
}: {
  ageBand: AgeBand;
  access: ContentAccess;
  needle: string;
  activity: 'All' | 'Colouring' | 'Crafts' | 'Worksheets';
  setActivity: (value: 'All' | 'Colouring' | 'Crafts' | 'Worksheets') => void;
  isPremium: boolean;
}) {
  const sheets = preferAgeItems(printables, ageBand, access, (item) => String(item.weekNumber)).filter(
    (item) => !needle || `${item.title} ${item.theme}`.toLowerCase().includes(needle),
  );
  const feasts = preferAgeItems(feastActivities, ageBand, access, (item) => item.feastId);
  const colouring = sheets.filter((item) => sheetKind(item.ageGroup) === 'colouring');
  const worksheets = sheets.filter((item) => sheetKind(item.ageGroup) === 'worksheets');
  return (
    <View style={{ gap: 12 }}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {(['All', 'Colouring', 'Crafts', 'Worksheets'] as const).map((label) => (
          <Chip key={label} label={label} selected={activity === label} onPress={() => setActivity(label)} />
        ))}
      </View>
      <AppText variant="small">
        {sheets.length} printable activities for {AGE_LABELS[ageBand]}. Colouring sheets are for ages 2–4 and 5–7. Worksheets are for ages 8–18. Crafts are the {feasts.length} feast-day activities.
      </AppText>
      {activity === 'Crafts' ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
          {feasts.map((feast) => {
            const name = displayFeastName(feast.feastId, saints.find((saint) => saint.id === feast.feastId)?.name);
            return (
              <Card
                key={feast.id}
                onPress={() => router.push({ pathname: '/feast/[id]', params: { id: feast.id } })}
                style={{ width: '48%', flexGrow: 1, flexBasis: '46%', minHeight: 120 }}
              >
                <AppText variant="heading">{name}</AppText>
                <AppText variant="small">{formatLong(feast.feastDate)}</AppText>
              </Card>
            );
          })}
        </View>
      ) : null}
      {activity === 'Colouring' && colouring.length === 0 ? (
        <AppText>Colouring pages in this library are written for ages 2–4 and 5–7. Open Worksheets for {AGE_LABELS[ageBand]}, or change the child’s age.</AppText>
      ) : null}
      {activity === 'Worksheets' && worksheets.length === 0 ? (
        <AppText>Worksheets in this library are written for ages 8–11, 12–14, and 15–18. Open Colouring for {AGE_LABELS[ageBand]}, or change the child’s age.</AppText>
      ) : null}
      {activity !== 'Crafts' ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
          {(activity === 'Colouring' ? colouring : activity === 'Worksheets' ? worksheets : sheets).map((item) => {
            const locked = printableLocked(item.weekNumber, isPremium);
            return (
              <Card
                key={item.id}
                onPress={() => router.push({ pathname: '/printable/[id]', params: { id: item.id } })}
                style={{ width: '48%', flexGrow: 1, flexBasis: '46%', minHeight: 128 }}
              >
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <AppText variant="label">{sheetKind(item.ageGroup) === 'colouring' ? 'Colouring' : 'Worksheet'}</AppText>
                  <Ionicons name="download-outline" size={20} color={colors.ink} />
                </View>
                <AppText variant="heading">{printableTitle(item.title) || item.theme}</AppText>
                <AppText variant="small">Week {item.weekNumber ?? '—'}{locked ? ' · Full library' : ''}</AppText>
              </Card>
            );
          })}
        </View>
      ) : null}
    </View>
  );
}

function openStory(kind: string, id: string) {
  if (kind === 'bible') router.push({ pathname: '/story/[id]', params: { id } });
  else if (kind === 'saint') router.push({ pathname: '/saint/[id]', params: { id } });
  else router.push({ pathname: '/virtue/[id]', params: { id } });
}
