import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { View } from 'react-native';
import { AppText, Card, Chip, LockDot, Screen, SearchField } from '../../components/ui';
import { getPrayer, planSource, prayers, prompts, resolveCycle } from '../../content/catalog';
import { itemMatchesAge } from '../../logic/age';
import { formatLong, localIso } from '../../logic/dates';
import { familyYear } from '../../logic/family';
import { buildDayPlan } from '../../logic/plan';
import { prayerLocked } from '../../logic/premium';
import { prayerMatchesFilter, type PrayerFilter } from '../../logic/present';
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
  const needle = query.trim().toLowerCase();
  const todayPrayer = plan.prompt?.traditionalPrayer ? getPrayer(plan.prompt.traditionalPrayer) : getPrayer('sign-of-cross');

  const list = prayers
    .filter((prayer) => itemMatchesAge({ ages: prayer.ages }, ageBand, access))
    .filter((prayer) => prayerMatchesFilter(prayer, filter))
    .filter((prayer) => !needle || `${prayer.title} ${prayer.text} ${prayer.shelf}`.toLowerCase().includes(needle));

  const promptCards = prompts
    .filter((prompt) => prompt.ageGroup === ageBand)
    .filter((prompt) => {
      if (filter === 'All') return false;
      return prayerMatchesFilter({ shelf: '', title: prompt.title, text: `${prompt.intention} ${prompt.prayerText}` }, filter);
    })
    .filter((prompt, index, all) => all.findIndex((item) => item.traditionalPrayer === prompt.traditionalPrayer) === index)
    .slice(0, 6);

  return (
    <Screen title="Prayers" kicker="Traditional prayers for home">
      <SearchField value={query} onChangeText={setQuery} placeholder="Search prayers" />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {FILTERS.map((item) => (
          <Chip key={item} label={item} selected={filter === item} onPress={() => setFilter(item)} />
        ))}
      </View>

      {filter === 'All' && todayPrayer ? (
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

      {list.length === 0 && promptCards.length === 0 ? (
        <AppText>No prayer in the library matches that search.</AppText>
      ) : null}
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
