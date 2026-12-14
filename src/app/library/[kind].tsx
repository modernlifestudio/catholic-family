import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState, type ReactElement } from 'react';
import { ListScreen } from '../../components/ListScreen';
import { ShowingFor } from '../../components/AgeBar';
import { Ionicons } from '@expo/vector-icons';
import { View, ScrollView } from 'react-native';
import { AppText, Card, Chip, LockDot, Screen, SearchField } from '../../components/ui';
import { feastActivities, guides, massCompanions, prayers, printables, quizzes, resolveCycle, saints, storyCards, STORY_FILTERS } from '../../content/catalog';
import { AGE_LABELS, itemMatchesAge, preferAgeItems } from '../../logic/age';
import { formatFeastDate, formatLong, localIso } from '../../logic/dates';
import { familyYear } from '../../logic/family';
import { gameLineup } from '../../logic/lineup';
import { displayFeastName, printableTitle, topicLabel } from '../../logic/present';
import { packKind } from '../../logic/sheets';
import { listForCycle, printableCycleKey, quizzesForCycle, storyCycleKey } from '../../logic/plan';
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
import { useToday } from '../../state/useToday';
import { quizOfDayId, storyWeekOf } from '../../logic/daily';
import { useFamily } from '../../state/FamilyContext';
import type { AgeBand } from '../../content/types';
import type { ContentAccess } from '../../logic/family';

export default function LibraryScreen() {
  const { kind } = useLocalSearchParams<{ kind: string }>();
  const { ageBand, family, isPremium } = useFamily();
  const today = useToday();
  const access = family?.contentAccess ?? 'age-matched';
  const date = family?.previewDate ?? localIso();
  const cycle = resolveCycle(family ? familyYear(family) : 'auto', date);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const [shelf, setShelf] = useState('All');
  const [activity, setActivity] = useState('All');
  const [seenAge, setSeenAge] = useState(ageBand);
  if (seenAge !== ageBand) {
    setSeenAge(ageBand);
    setActivity('All');
  }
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

  const rows: ReactElement[] =
    kind === 'stories'
      ? listForCycle(storyCards(), cycle, storyCycleKey)
            .filter((card) => itemMatchesAge({ ageGroup: card.ageGroup }, ageBand, access))
            .filter((card) => filter === 'all' || card.category === filter)
            .filter((card) => !needle || `${card.title} ${card.subtitle}`.toLowerCase().includes(needle))
            .map((card) => {
              const locked = storyLocked(card.weekNumber, isPremium, card.id === today.storyId, storyWeekOf(today.storyId));
              return (
                <Card key={card.key} onPress={() => openStory(card.kind, card.id)}>
                  <RowTitle title={card.title} locked={locked} />
                  <AppText variant="small">
                    {card.subtitle} · {AGE_LABELS[card.ageGroup as AgeBand] ?? 'All ages'}
                  </AppText>
                </Card>
              );
            })
      :     kind === 'saints'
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
      :     kind === 'prayers'
      ? prayers
            .filter((prayer) => itemMatchesAge({ ages: prayer.ages }, ageBand, access))
            .filter((prayer) => shelf === 'All' || prayer.shelf === shelf)
            .filter((prayer) => !needle || prayer.title.toLowerCase().includes(needle))
            .map((prayer) => (
              <Card key={prayer.id} onPress={() => router.push({ pathname: '/prayer/[id]', params: { id: prayer.id } })}>
                <RowTitle title={prayer.title} locked={prayerLocked(prayer.id, isPremium, today.prayerId)} />
                <AppText variant="small">{prayer.shelf} · traditional prayer</AppText>
              </Card>
            ))
      :     kind === 'feasts'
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
      :     kind === 'guides'
      ? preferAgeItems(guides, ageBand, access, (guide) => String(guide.index))
            .filter((guide) => !needle || `${guide.title} ${guide.topic}`.toLowerCase().includes(needle))
            .map((guide) => (
              <Card key={guide.id} onPress={() => router.push({ pathname: '/guide/[id]', params: { id: guide.id } })}>
                <RowTitle title={guide.title.replace(/\s*\(Ages[^)]*\)\s*/i, '')} locked={guideLocked(guide.index, isPremium)} />
                <AppText variant="small">{topicLabel(guide.topic)}</AppText>
              </Card>
            ))
      :     kind === 'mass'
      ? massCompanions
            .filter((item) => item.yearCycle === cycle && itemMatchesAge({ ageGroup: item.ageGroup }, ageBand, access))
            .filter((item) => !needle || `${item.title} ${item.scriptureRefs.join(' ')}`.toLowerCase().includes(needle))
            .map((item) => (
              <Card key={item.id} onPress={() => router.push({ pathname: '/gospel/[id]', params: { id: item.id } })}>
                <RowTitle title={item.title} locked={massLocked({ season: item.season, sundayId: item.sundayId, date: item.date, freeDate: today.sundayDate, isPremium })} />
                <AppText variant="small">
                  {formatLong(item.date)} · {item.scriptureRefs.join(' · ')}
                </AppText>
              </Card>
            ))
      : kind === 'games'
      ? quizzesForCycle(quizzes, cycle)
            .filter((quiz) => itemMatchesAge({ ageGroup: quiz.ageGroup }, ageBand, access))
            .filter((quiz) => !needle || `${quiz.title} ${quiz.theme}`.toLowerCase().includes(needle))
            .map((quiz) => (
              <Card key={quiz.id} onPress={() => router.push({ pathname: '/quiz/[id]', params: { id: quiz.id } })}>
                <RowTitle title={quiz.title} locked={quizLocked(quiz.order, isPremium, quiz.id === quizOfDayId(ageBand, today.date))} />
                <AppText variant="small">{quiz.theme}</AppText>
              </Card>
            ))
      : [];

  return (
    <ListScreen
      back
      title={title}
      kicker={access === 'age-matched' ? `Ages ${ageBand}` : 'All ages'}
      header={
        <>
      <ShowingFor />
      <SearchField value={query} onChangeText={setQuery} placeholder={`Search ${title.toLowerCase()}`} />
      {kind === 'stories' ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
          {STORY_FILTERS.map((item) => (
            <Chip key={item.id} label={item.label} selected={filter === item.id} onPress={() => setFilter(item.id)} />
          ))}
        </ScrollView>
      ) : null}
      {kind === 'prayers' ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {shelves.map((item) => (
            <Chip key={item} label={item} selected={shelf === item} onPress={() => setShelf(item)} />
          ))}
        </View>
      ) : null}







      {kind === 'printables' ? (
        <PrintableGrid
          ageBand={ageBand}
          access={access}
          needle={needle}
          activity={activity}
          setActivity={setActivity}
          isPremium={isPremium}
          cycle={cycle}
        />
      ) : null}







      {kind === 'games' ? (
        <>
          {gameLineup(ageBand).map((game) => (
            <Card key={game.kind} onPress={() => router.push({ pathname: '/game/[kind]', params: { kind: game.kind } })}>
              <RowTitle title={game.title} locked={game.kind !== 'colouring' && gameLocked(game.kind, isPremium, ageBand, today.date)} />
              <AppText variant="small">{game.subtitle}</AppText>
            </Card>
          ))}
          <AppText variant="heading">Quizzes for ages {ageBand}</AppText>
        </>
      ) : null}
        </>
      }
      data={rows}
      keyOf={(row, index) => String(row.key ?? index)}
      renderItem={(row) => row}
      empty={kind === 'printables' || kind === 'games' ? undefined : <AppText>Nothing matches that search for this age.</AppText>}
    />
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

const PACK_LABEL: Record<string, string> = {
  colouring: 'Colouring',
  trace: 'Trace',
  puzzle: 'Puzzle',
  exam: 'Worksheet',
  journal: 'Journal',
};

function filtersFor(age: AgeBand): string[] {
  if (age === '2-4' || age === '5-7') return ['All', 'Colouring', 'Feast crafts'];
  if (age === '8-11') return ['All', 'Puzzles', 'Feast days'];
  return ['All', 'Worksheets', 'Journals', 'Feast days'];
}

function PrintableGrid({
  ageBand,
  access,
  needle,
  activity,
  setActivity,
  isPremium,
  cycle,
}: {
  cycle: string;
  ageBand: AgeBand;
  access: ContentAccess;
  needle: string;
  activity: string;
  setActivity: (value: string) => void;
  isPremium: boolean;
}) {
  const sheets = preferAgeItems(listForCycle(printables, cycle, printableCycleKey), ageBand, access, (item) => String(item.weekNumber)).filter(
    (item) => !needle || `${item.title} ${item.theme}`.toLowerCase().includes(needle),
  );
  const feasts = preferAgeItems(feastActivities, ageBand, access, (item) => item.feastId);
  const feastFilter = activity === 'Feast crafts' || activity === 'Feast days';
  const visible = sheets.filter((item) => {
    const kind = packKind(item.ageGroup);
    if (activity === 'All' || feastFilter) return true;
    if (activity === 'Colouring') return kind === 'colouring' || kind === 'trace';
    if (activity === 'Puzzles') return kind === 'puzzle';
    if (activity === 'Worksheets') return kind === 'exam';
    if (activity === 'Journals') return kind === 'journal';
    return true;
  });
  return (
    <View style={{ gap: 12 }}>
      <Card accessibilityLabel="Printables by season" onPress={() => router.push('/season-printables')}>
        <AppText variant="label">By season</AppText>
        <AppText variant="heading">Seasonal bundles</AppText>
        <AppText variant="small">Advent, Christmas, Lent, Holy Week and Easter, Pentecost, Ordinary Time, Saints of Britain and Ireland</AppText>
      </Card>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {filtersFor(ageBand).map((label) => (
          <Chip key={label} label={label} selected={activity === label} onPress={() => setActivity(label)} />
        ))}
      </View>
      <AppText variant="small">
        {sheets.length} packs for {AGE_LABELS[ageBand]}, plus {feasts.length} feast-day activities. {packKind(ageBand) === 'colouring' ? 'This age colours a plate.' : packKind(ageBand) === 'trace' ? 'This age traces a word and draws.' : packKind(ageBand) === 'puzzle' ? 'This age gets puzzle sheets, not a colouring book.' : packKind(ageBand) === 'exam' ? 'This age gets worksheets and discussion sheets.' : 'This age gets prayer journals and exam-style sheets. No colouring pages.'}
      </AppText>
      {feastFilter ? (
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
      ) : (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
          {visible.map((item) => {
            const locked = printableLocked(item.weekNumber, isPremium);
            return (
              <Card
                key={item.id}
                onPress={() => router.push({ pathname: '/printable/[id]', params: { id: item.id } })}
                style={{ width: '48%', flexGrow: 1, flexBasis: '46%', minHeight: 128 }}
              >
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <AppText variant="label">{PACK_LABEL[packKind(item.ageGroup)] ?? 'Sheet'}</AppText>
                  <Ionicons name="download-outline" size={20} color={colors.ink} />
                </View>
                <AppText variant="heading">{printableTitle(item.title) || item.theme}</AppText>
                <AppText variant="small">Week {item.weekNumber ?? '—'}{locked ? ' · Full library' : ''}</AppText>
              </Card>
            );
          })}
        </View>
      )}
    </View>
  );
}

function openStory(kind: string, id: string) {
  if (kind === 'bible') router.push({ pathname: '/story/[id]', params: { id } });
  else if (kind === 'saint') router.push({ pathname: '/saint/[id]', params: { id } });
  else router.push({ pathname: '/virtue/[id]', params: { id } });
}

