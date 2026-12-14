import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { ListScreen } from '../../components/ListScreen';
import { ParentAgeMenu } from '../../components/AgeBar';
import { AppText, Card, Chip, EmptyState, ListGroup, ListRow, LockDot, SearchField, Segmented } from '../../components/ui';
import { getPrayer, planSource, prayers, prompts, resolveCycle } from '../../content/catalog';
import { itemMatchesAge } from '../../logic/age';
import { formatLong, localIso } from '../../logic/dates';
import { familyYear } from '../../logic/family';
import { buildDayPlan, promptsForCycle } from '../../logic/plan';
import { prayerLocked } from '../../logic/premium';
import { prayerResults, type PrayerFilter } from '../../logic/present';
import { previewText } from '../../logic/text';
import { bookPrayerLocked, bookPrayersFor, prayerBookMeta, searchBook } from '../../prayerbook/library';
import { useFamily } from '../../state/FamilyContext';
import { View } from 'react-native';

const FILTERS: PrayerFilter[] = ['All', 'Morning', 'Evening', 'Healing'];

type Row =
  | { kind: 'core'; id: string; title: string; line: string; locked: boolean; prompt?: string }
  | { kind: 'book'; id: string; title: string; line: string; locked: boolean };

/** Pray: the everyday prayers and the whole Prayer Book in one place, with one search. */
export default function PrayScreen() {
  const { family, ageBand, isPremium } = useFamily();
  const access = family?.contentAccess ?? 'age-matched';
  const allAges = access === 'all-ages';
  const date = family?.previewDate ?? localIso();
  const cycle = resolveCycle(family ? familyYear(family) : 'auto', date);
  const plan = useMemo(() => buildDayPlan(date, ageBand, planSource(cycle)), [date, ageBand, cycle]);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<PrayerFilter>('All');
  const [view, setView] = useState<'everyday' | 'book'>('everyday');
  const meta = prayerBookMeta();
  const todayPrayer = plan.prompt?.traditionalPrayer ? getPrayer(plan.prompt.traditionalPrayer) : getPrayer('sign-of-cross');
  const searching = query.trim().length > 0;

  const results = useMemo(
    () =>
      prayerResults({
        prayers: prayers.filter((prayer) => itemMatchesAge({ ages: prayer.ages }, ageBand, access)),
        prompts: promptsForCycle(prompts, ageBand, cycle),
        filter,
        query,
        titleOf: (id) => (id ? getPrayer(id)?.title ?? '' : ''),
      }),
    [ageBand, access, filter, query, cycle],
  );

  const rows: Row[] = useMemo(() => {
    if (searching) {
      const core: Row[] = results.prayers.map((p) => ({ kind: 'core', id: p.id, title: p.title, line: p.shelf, locked: prayerLocked(p.id, isPremium) }));
      const book: Row[] = searchBook(query, ageBand, allAges).map((p) => ({ kind: 'book', id: p.id, title: p.t, line: meta.chapters[p.c]?.title ?? 'Prayer Book', locked: bookPrayerLocked(p, isPremium) }));
      return [...core, ...book];
    }
    if (view === 'everyday') {
      return [
        ...results.prayers.map((p): Row => ({ kind: 'core', id: p.id, title: p.title, line: previewText(p.text, 80), locked: prayerLocked(p.id, isPremium) })),
        ...results.prompts.map((p): Row => ({ kind: 'core', id: p.traditionalPrayer || 'sign-of-cross', prompt: p.id, title: p.title.replace(/^Day\s+\d+:\s*/i, ''), line: previewText(p.intention, 80), locked: false })),
      ];
    }
    return [];
  }, [searching, view, results, query, ageBand, allAges, isPremium, meta.chapters]);

  const open = (row: Row) =>
    row.kind === 'book'
      ? router.push({ pathname: '/prayer-book/[id]', params: { id: row.id } })
      : router.push({ pathname: '/prayer/[id]', params: row.kind === 'core' && row.prompt ? { id: row.id, prompt: row.prompt } : { id: row.id } });

  const header = (
    <>
      <ParentAgeMenu />
      <SearchField testID="prayers-search" value={query} onChangeText={setQuery} placeholder={'Search ' + (meta.prayers.length + prayers.length) + ' prayers'} />
      {searching ? (
        <AppText variant="small">{rows.length} prayers found</AppText>
      ) : (
        <>
          {todayPrayer ? (
            <Card
              accessibilityLabel={'Today’s prayer, ' + todayPrayer.title}
              onPress={() => router.push({ pathname: '/prayer/[id]', params: { id: todayPrayer.id, prompt: plan.prompt?.id } })}
            >
              <AppText variant="label">Today · {formatLong(plan.date)}</AppText>
              <AppText variant="heading">{todayPrayer.title}</AppText>
              <AppText numberOfLines={2}>{previewText(plan.prompt?.prayerText || todayPrayer.text, 120)}</AppText>
            </Card>
          ) : null}
          <Segmented
            options={[
              { id: 'everyday', label: 'Everyday prayers' },
              { id: 'book', label: 'Prayer Book' },
            ]}
            value={view}
            onChange={setView}
          />
          {view === 'everyday' ? (
            <>
            <ListGroup title="Pray together">
              <ListRow icon="ellipse-outline" title="Family Rosary" body="Today’s mysteries, bead by bead" onPress={() => router.push('/rosary')} />
              <ListRow icon="calendar-number-outline" title="Novenas" body="Nine days of prayer, at your pace" onPress={() => router.push('/novenas')} />
              <ListRow icon="walk-outline" title="Stations of the Cross" body="Fourteen stops with Jesus, for every age" onPress={() => router.push('/stations')} />
              <ListRow icon="sunny-outline" title="Morning, mealtime and bedtime" body="Short routines, step by step" onPress={() => router.push({ pathname: '/routine-player/[id]', params: { id: 'morning' } })} />
            </ListGroup>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {FILTERS.map((item) => (
                <Chip key={item} label={item} selected={filter === item} onPress={() => setFilter(item)} />
              ))}
            </View>
            </>
          ) : (
            <>
              <ListGroup title={meta.source.title}>
                {meta.chapters.map((chapter, index) => {
                  const count = bookPrayersFor(index, ageBand, allAges).length;
                  if (count === 0) return null;
                  return (
                    <ListRow
                      key={chapter.id}
                      title={chapter.title.replace(/\s+prayers$/i, '')}
                      body={count + ' prayers'}
                      onPress={() => router.push({ pathname: '/prayer-book/chapter/[id]', params: { id: chapter.id } })}
                    />
                  );
                })}
              </ListGroup>
              <ListGroup title="Devotions">
                <ListRow title="Novenas, litanies and saints" body="Nine-day prayers, litanies and the Stations" onPress={() => router.push('/devotions')} />
              </ListGroup>
            </>
          )}
        </>
      )}
    </>
  );

  return (
    <ListScreen
      back
      title="Prayer Book"
      kicker="Prayers for every moment"
      header={header}
      data={rows}
      keyOf={(row, index) => row.kind + '-' + row.id + '-' + index}
      renderItem={(row) => (
        <Card accessibilityLabel={row.title} onPress={() => open(row)}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <AppText variant="heading" style={{ flex: 1 }}>{row.title}</AppText>
            {row.locked ? <LockDot /> : null}
          </View>
          <AppText variant="small" numberOfLines={2}>{row.line}</AppText>
        </Card>
      )}
      empty={
        searching || view === 'everyday' ? (
          <EmptyState
            title="No prayers found"
            body={searching ? 'Check the spelling or try another word.' : 'No prayer in ' + filter + ' for this age yet.'}
            actionLabel={searching ? 'Clear search' : undefined}
            onAction={searching ? () => setQuery('') : undefined}
          />
        ) : null
      }
    />
  );
}
