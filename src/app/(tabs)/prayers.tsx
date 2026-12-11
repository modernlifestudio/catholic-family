import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { View } from 'react-native';
import { AppText, Card, Chip, EmptyState, LockDot, Screen, SearchField } from '../../components/ui';
import { getPrayer, planSource, prayers, prompts, resolveCycle } from '../../content/catalog';
import { itemMatchesAge } from '../../logic/age';
import { formatLong, localIso } from '../../logic/dates';
import { familyYear } from '../../logic/family';
import { buildDayPlan } from '../../logic/plan';
import { prayerLocked } from '../../logic/premium';
import { prayerResults, type PrayerFilter } from '../../logic/present';
import { previewText } from '../../logic/text';
import { useFamily } from '../../state/FamilyContext';
import { colors, tiles } from '../../theme/tokens';

const FILTERS: PrayerFilter[] = ['All', 'Morning', 'Evening', 'Healing'];

const SHELF_TINT: Record<string, string> = {
  Morning: '#F0A04B',
  Mealtimes: '#F0A04B',
  Bedtime: '#3E4C68',
  Forgiveness: '#E85A8C',
  Marian: '#14A3A3',
  Mass: '#7C5CDB',
  Saints: tiles.saint,
  Easter: tiles.prayers,
  Lent: '#8C6A32',
  Traditional: tiles.games,
};

export default function PrayersScreen() {
  const { family, ageBand, isPremium } = useFamily();
  const access = family?.contentAccess ?? 'age-matched';
  const date = family?.previewDate ?? localIso();
  const cycle = resolveCycle(family ? familyYear(family) : 'auto', date);
  const plan = useMemo(() => buildDayPlan(date, ageBand, planSource(cycle)), [date, ageBand, cycle]);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<PrayerFilter>('All');
  const todayPrayer = plan.prompt?.traditionalPrayer ? getPrayer(plan.prompt.traditionalPrayer) : getPrayer('sign-of-cross');

  // BUG_CF_005 / BUG_CF_006: search and category apply together to every row, prompt cards included.
  const results = useMemo(
    () =>
      prayerResults({
        prayers: prayers.filter((prayer) => itemMatchesAge({ ages: prayer.ages }, ageBand, access)),
        prompts: prompts.filter((prompt) => prompt.ageGroup === ageBand),
        filter,
        query,
        titleOf: (id) => (id ? getPrayer(id)?.title ?? '' : ''),
      }),
    [ageBand, access, filter, query],
  );
  const list = results.prayers;
  const promptCards = results.prompts;

  return (
    <Screen title="Prayers" kicker="Traditional prayers for home">
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <View style={{ flex: 1 }}>
          <Card onPress={() => router.push('/prayer-book')}>
            <AppText variant="heading">Prayer book</AppText>
            <AppText variant="small">Prayers for every need</AppText>
          </Card>
        </View>
        <View style={{ flex: 1 }}>
          <Card onPress={() => router.push('/mass-follow')}>
            <AppText variant="heading">Follow the Mass</AppText>
            <AppText variant="small">Step by step, quietly</AppText>
          </Card>
        </View>
      </View>
      <SearchField testID="prayers-search" value={query} onChangeText={setQuery} placeholder="Search prayers" />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {FILTERS.map((item) => (
          <Chip key={item} label={item} selected={filter === item} onPress={() => setFilter(item)} />
        ))}
      </View>

      {results.empty ? (
        <EmptyState
          title="No results found"
          body={
            results.searching
              ? `No prayer matches “${query.trim()}”${filter === 'All' ? '' : ` in ${filter}`}. Check the spelling or try another word.`
              : `No prayer in ${filter} for this age yet.`
          }
          actionLabel={results.searching ? 'Clear search' : undefined}
          onAction={results.searching ? () => setQuery('') : undefined}
        />
      ) : null}

      {filter === 'All' && !results.searching && todayPrayer ? (
        <Card
          onPress={() =>
            router.push({
              pathname: '/prayer/[id]',
              params: { id: todayPrayer.id, prompt: plan.prompt?.id },
            })
          }
        >
          <AppText variant="label">{formatLong(plan.date)}</AppText>
          <AppText variant="heading">Today’s prayer · {todayPrayer.title}</AppText>
          <AppText numberOfLines={2}>{previewText(plan.prompt?.prayerText || todayPrayer.text, 120)}</AppText>
        </Card>
      ) : null}

      {list.map((prayer) => (
        <PrayerRow
          key={prayer.id}
          title={prayer.title}
          line={previewText(prayer.text, 90)}
          tint={SHELF_TINT[prayer.shelf] ?? tiles.prayers}
          icon={prayer.shelf === 'Bedtime' ? 'weather-night' : prayer.shelf === 'Forgiveness' ? 'heart' : 'hands-pray'}
          locked={prayerLocked(prayer.id, isPremium)}
          onPress={() => router.push({ pathname: '/prayer/[id]', params: { id: prayer.id } })}
        />
      ))}

      {promptCards.map((prompt) => (
        <PrayerRow
          key={prompt.id}
          title={prompt.title.replace(/^Day\s+\d+:\s*/i, '')}
          line={previewText(prompt.intention, 90)}
          tint={filter === 'Healing' ? tiles.parent : filter === 'Evening' ? colors.ink : tiles.saint}
          icon="hands-pray"
          locked={false}
          onPress={() =>
            router.push({
              pathname: '/prayer/[id]',
              params: { id: prompt.traditionalPrayer || 'sign-of-cross', prompt: prompt.id },
            })
          }
        />
      ))}
    </Screen>
  );
}

function PrayerRow({
  title,
  line,
  tint,
  icon,
  locked,
  onPress,
}: {
  title: string;
  line: string;
  tint: string;
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
  locked: boolean;
  onPress: () => void;
}) {
  return (
    <Card onPress={onPress}>
      <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
        <View
          style={{
            width: 58,
            height: 58,
            borderRadius: 16,
            backgroundColor: tint,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <MaterialCommunityIcons name={icon} size={26} color="#ffffff" />
        </View>
        <View style={{ flex: 1, gap: 2 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <AppText variant="heading" style={{ flex: 1, fontSize: 17 }}>
              {title}
            </AppText>
            {locked ? <LockDot /> : null}
          </View>
          <AppText variant="small" numberOfLines={2}>
            {line}
          </AppText>
        </View>
      </View>
    </Card>
  );
}
