import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { ListScreen } from '../../components/ListScreen';
import { AppText, Card, Chip, EmptyState, SearchField, Segmented } from '../../components/ui';
import { filterSaints, saintRows, SAINT_THEMES, type SaintRow, type SaintTheme } from '../../features/saintsBrowser';
import { formatFeast, MONTH_NAMES } from '../../logic/uxWave2';

/** Saints browser: search, feast month, theme, and a UK and Ireland spotlight. */
export default function SaintsBrowser() {
  const [query, setQuery] = useState('');
  const [scope, setScope] = useState<'all' | 'uk'>('all');
  const [month, setMonth] = useState<number | null>(null);
  const [theme, setTheme] = useState<SaintTheme | null>(null);
  const rows = useMemo(() => filterSaints(saintRows(), { query, month, theme, ukOnly: scope === 'uk' }), [query, month, theme, scope]);
  const open = (row: SaintRow) =>
    row.spotlightId
      ? router.push({ pathname: '/saints/uk/[id]', params: { id: row.spotlightId } })
      : router.push({ pathname: '/saint/[id]', params: { id: row.catalogId ?? '' } });
  const header = (
    <>
      <SearchField value={query} onChangeText={setQuery} placeholder="Search saints, places or patrons" />
      <Segmented options={[{ id: 'all', label: 'All saints' }, { id: 'uk', label: 'UK and Ireland' }]} value={scope} onChange={setScope} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
        <Chip label="Any month" selected={month === null} onPress={() => setMonth(null)} />
        {MONTH_NAMES.map((m, i) => (
          <Chip key={m} label={m} selected={month === i + 1} onPress={() => setMonth(month === i + 1 ? null : i + 1)} />
        ))}
      </ScrollView>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
        <Chip label="Any theme" selected={theme === null} onPress={() => setTheme(null)} />
        {SAINT_THEMES.map((t) => (
          <Chip key={t.id} label={t.label} selected={theme === t.id} onPress={() => setTheme(theme === t.id ? null : t.id)} />
        ))}
      </ScrollView>
      <AppText variant="small">{rows.length} saints</AppText>
    </>
  );
  return (
    <ListScreen
      back
      title="Saints"
      kicker="Friends of God for every day"
      header={header}
      data={rows}
      keyOf={(r) => r.key}
      renderItem={(r) => (
        <Card accessibilityLabel={r.name + ', ' + formatFeast(r.feast)} onPress={() => open(r)}>
          <AppText variant="label">{formatFeast(r.feast)}{r.uk ? ' · UK and Ireland' : ''}</AppText>
          <AppText variant="heading">{r.name}</AppText>
          {r.line ? <AppText variant="small" numberOfLines={1}>{r.line}</AppText> : null}
        </Card>
      )}
      empty={<View><EmptyState title="No saints found" body="Try another month, theme or word." /></View>}
    />
  );
}
