import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';
import { ColouringCanvas } from '../../components/ColouringCanvas';
import { AppText, Button, Screen, SectionHeader } from '../../components/ui';
import type { SavedColouring } from '../../colouring/engine';
import { pagesByCategory } from '../../colouring/pages';
import { activeChild } from '../../logic/family';
import { loadColouring } from '../../state/colouringStore';
import { useFamily } from '../../state/FamilyContext';

/** Quiet Pages: silent tap-to-fill colouring. No sound and no vibration, so it is fine in church. */
export default function QuietPagesScreen() {
  const { mass } = useLocalSearchParams<{ mass?: string }>();
  const { family } = useFamily();
  const childId = (family && activeChild(family)?.id) || 'family';
  const [saved, setSaved] = useState<SavedColouring>({});
  useEffect(() => {
    void loadColouring().then(setSaved);
  }, []);
  return (
    <Screen back title="Quiet Pages" kicker="Silent colouring">
      {mass ? <Button label="Back to Mass" tone="secondary" onPress={() => router.back()} /> : null}
      {pagesByCategory().map((group) => (
        <View key={group.category} style={{ gap: 8 }}>
          <SectionHeader title={group.category} />
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
            {group.pages.map((page) => (
              <Pressable
                key={page.id}
                accessibilityRole="button"
                accessibilityLabel={'Colour ' + page.title}
                onPress={() => router.push({ pathname: '/quiet-pages/[id]', params: { id: page.id, ...(mass ? { mass: '1' } : {}) } })}
                style={{ width: '47%', flexGrow: 1, gap: 6 }}
              >
                <ColouringCanvas page={page} fills={saved[childId]?.[page.id] ?? {}} />
                <AppText variant="small">{page.title}</AppText>
              </Pressable>
            ))}
          </View>
        </View>
      ))}
    </Screen>
  );
}
