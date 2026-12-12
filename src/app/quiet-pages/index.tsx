import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { ColouringCanvas } from '../../components/ColouringCanvas';
import { AppText, Button, Chip, Screen } from '../../components/ui';
import type { SavedColouring } from '../../colouring/engine';
import { CATEGORIES, pagesByCategory, type Category } from '../../colouring/pages';
import { activeChild } from '../../logic/family';
import { loadColouring } from '../../state/colouringStore';
import { useFamily } from '../../state/FamilyContext';
import { useTheme } from '../../theme/ThemeContext';

type Filter = 'All' | Category;
const FILTERS: Filter[] = ['All', ...CATEGORIES];

/** Quiet Pages: silent tap-to-fill colouring. No sound and no vibration, so it is fine in church. */
export default function QuietPagesScreen() {
  const { mass } = useLocalSearchParams<{ mass?: string }>();
  const { family } = useFamily();
  const { palette } = useTheme();
  const childId = (family && activeChild(family)?.id) || 'family';
  const [saved, setSaved] = useState<SavedColouring>({});
  const [filter, setFilter] = useState<Filter>('All');
  useEffect(() => {
    void loadColouring().then(setSaved);
  }, []);
  const groups = pagesByCategory().filter((g) => filter === 'All' || g.category === filter);
  return (
    <Screen back title="Quiet Pages" kicker="Silent colouring">
      <AppText variant="small">Tap a page, choose a colour, then tap a shape. Silent, so it is fine at Mass.</AppText>
      {mass ? <Button label="Back to Mass" tone="secondary" onPress={() => router.back()} /> : null}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingRight: 8 }}>
        {FILTERS.map((f) => (
          <Chip key={f} label={f} selected={filter === f} onPress={() => setFilter(f)} />
        ))}
      </ScrollView>
      {groups.map((group) => (
        <View key={group.category} style={{ gap: 10 }}>
          <AppText variant="label">{group.category}</AppText>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
            {group.pages.map((page) => {
              const started = Object.keys(saved[childId]?.[page.id] ?? {}).length > 0;
              return (
                <Pressable
                  key={page.id}
                  accessibilityRole="button"
                  accessibilityLabel={'Colour ' + page.title}
                  onPress={() => router.push({ pathname: '/quiet-pages/[id]', params: { id: page.id, ...(mass ? { mass: '1' } : {}) } })}
                  style={({ pressed }) => ({
                    width: '47%',
                    flexGrow: 1,
                    backgroundColor: palette.surface,
                    borderRadius: 18,
                    borderWidth: 1,
                    borderColor: palette.line,
                    padding: 10,
                    gap: 8,
                    opacity: pressed ? 0.92 : 1,
                    shadowColor: palette.shadow,
                    shadowOpacity: 0.05,
                    shadowRadius: 10,
                    shadowOffset: { width: 0, height: 3 },
                    elevation: 1,
                  })}
                >
                  <View style={{ borderRadius: 12, overflow: 'hidden', backgroundColor: '#FFFFFF' }}>
                    <ColouringCanvas page={page} fills={saved[childId]?.[page.id] ?? {}} />
                  </View>
                  <AppText variant="heading" style={{ fontSize: 15, lineHeight: 20 }}>{page.title}</AppText>
                  {started ? <AppText variant="small" style={{ fontSize: 12 }}>Started</AppText> : null}
                </Pressable>
              );
            })}
          </View>
        </View>
      ))}
    </Screen>
  );
}
