import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { ColouringCanvas } from '../../components/ColouringCanvas';
import { ListScreen } from '../../components/ListScreen';
import { AppText, Button, Chip, LockDot } from '../../components/ui';
import { quietLocked } from '../../logic/quietFree';
import type { SavedColouring } from '../../colouring/engine';
import { CATEGORIES, PAGES, categoryOf, type Category, type ColouringPage } from '../../colouring/pages';
import { activeChild } from '../../logic/family';
import { localIso } from '../../logic/dates';
import { loadColouring } from '../../state/colouringStore';
import { useFamily } from '../../state/FamilyContext';
import { useTheme } from '../../theme/ThemeContext';

type Filter = 'All' | Category;
const FILTERS: Filter[] = ['All', ...CATEGORIES];
type Row = { key: string; heading?: string; pages?: ColouringPage[] };

/** Quiet Pages: silent tap-to-fill colouring, virtualised in rows of two. No sound and no vibration, so it is fine in church. */
export default function QuietPagesScreen() {
  const { mass } = useLocalSearchParams<{ mass?: string }>();
  const { family, isPremium } = useFamily();
  const { palette, kid } = useTheme();
  const childId = (family && activeChild(family)?.id) || 'family';
  const [saved, setSaved] = useState<SavedColouring>({});
  const [filter, setFilter] = useState<Filter>('All');
  useEffect(() => {
    void loadColouring().then(setSaved);
  }, []);
  const rows = useMemo(() => {
    const out: Row[] = [];
    for (const category of CATEGORIES) {
      if (filter !== 'All' && filter !== category) continue;
      const pages = PAGES.filter((p) => categoryOf(p) === category);
      if (!pages.length) continue;
      out.push({ key: 'h-' + category, heading: category + ' · ' + pages.length });
      for (let i = 0; i < pages.length; i += 2) out.push({ key: pages[i].id, pages: pages.slice(i, i + 2) });
    }
    return out;
  }, [filter]);
  const tile = (page: ColouringPage) => {
    const started = Object.keys(saved[childId]?.[page.id] ?? {}).length > 0;
    return (
      <Pressable
        key={page.id}
        accessibilityRole="button"
        accessibilityLabel={'Colour ' + page.title}
        onPress={() => router.push({ pathname: '/quiet-pages/[id]', params: { id: page.id, ...(mass ? { mass: '1' } : {}) } })}
        style={({ pressed }) => ({ flex: 1, minHeight: kid ? 64 : 44, backgroundColor: pressed ? palette.surfaceAlt : palette.surface, borderRadius: 18, borderWidth: 1, borderColor: palette.line, padding: 10, gap: 8 })}
      >
        <View style={{ borderRadius: 12, overflow: 'hidden', backgroundColor: palette.paper }}>
          <ColouringCanvas page={page} fills={saved[childId]?.[page.id] ?? {}} />
        </View>
        <AppText variant="heading" style={{ fontSize: 15, lineHeight: 20 }}>{page.title}</AppText>
        {quietLocked(page.id, isPremium, family?.previewDate ?? localIso()) ? <LockDot /> : started ? <AppText variant="small" style={{ fontSize: 12 }}>Started</AppText> : null}
      </Pressable>
    );
  };
  return (
    <ListScreen
      back
      title="Quiet Pages"
      kicker={PAGES.length + ' silent colouring pages'}
      header={
        <>
          <AppText variant="small">Tap a page, choose a colour, then tap a shape. Silent, so it is fine at Mass.</AppText>
          {mass ? <Button label="Back to Mass" tone="secondary" onPress={() => router.back()} /> : null}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingRight: 8 }}>
            {FILTERS.map((f) => <Chip key={f} label={f} selected={filter === f} onPress={() => setFilter(f)} />)}
          </ScrollView>
        </>
      }
      data={rows}
      keyOf={(row) => row.key}
      renderItem={(row) =>
        row.heading ? (
          <AppText variant="label">{row.heading}</AppText>
        ) : (
          <View style={{ flexDirection: 'row', gap: 12 }}>
            {(row.pages ?? []).map(tile)}
            {(row.pages ?? []).length === 1 ? <View style={{ flex: 1 }} /> : null}
          </View>
        )
      }
    />
  );
}
