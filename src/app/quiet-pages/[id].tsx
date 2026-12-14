import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Pressable, View } from 'react-native';
import { ColouringCanvas } from '../../components/ColouringCanvas';
import { AppText, Button, EmptyState, Screen, PremiumPanel } from '../../components/ui';
import { quietLocked } from '../../logic/quietFree';
import { clearAll, fillRegion, loadFills, saveFills, startState, undo, type ColouringState } from '../../colouring/engine';
import { pageById, QUIET_PALETTE } from '../../colouring/pages';
import { activeChild } from '../../logic/family';
import { localIso } from '../../logic/dates';
import { loadColouring, storeColouring } from '../../state/colouringStore';
import { useFamily } from '../../state/FamilyContext';

export default function QuietPageScreen() {
  const { id, mass } = useLocalSearchParams<{ id: string; mass?: string }>();
  const page = id ? pageById(id) : null;
  const { family, isPremium } = useFamily();
  const childId = (family && activeChild(family)?.id) || 'family';
  const [ink, setInk] = useState<string>(QUIET_PALETTE[5]);
  const [state, setState] = useState<ColouringState>(startState());
  const loaded = useRef(false);

  useEffect(() => {
    if (!page) return;
    void loadColouring().then((saved) => {
      setState(startState(loadFills(saved, childId, page.id, page.regions.map((r) => r.id))));
      loaded.current = true;
    });
  }, [page, childId]);

  useEffect(() => {
    if (!page || !loaded.current) return;
    void loadColouring().then((saved) => storeColouring(saveFills(saved, childId, page.id, state.fills)));
  }, [state.fills, page, childId]);

  if (page && quietLocked(page.id, isPremium, family?.previewDate ?? localIso())) {
    return (
      <Screen back title="Quiet Pages">
        <PremiumPanel what="This colouring page" />
      </Screen>
    );
  }
  if (!page) {
    return (
      <Screen back title="Quiet Pages">
        <EmptyState title="Not found" body="This page is not in Quiet Pages." />
      </Screen>
    );
  }
  return (
    <Screen back title={page.title} kicker="Tap a colour, then tap a shape">
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {QUIET_PALETTE.map((colour) => (
          <Pressable
            key={colour}
            accessibilityRole="button"
            accessibilityLabel={'Choose colour ' + colour}
            accessibilityState={{ selected: ink === colour }}
            onPress={() => setInk(colour)}
            style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: colour, borderWidth: ink === colour ? 3 : 1, borderColor: ink === colour ? '#1B2A4A' : '#EAE3D5', transform: [{ scale: ink === colour ? 1.08 : 1 }] }}
          />
        ))}
      </View>
      <View style={{ backgroundColor: '#FFFFFF', borderRadius: 20, borderWidth: 1, borderColor: '#EAE3D5', padding: 8, shadowColor: '#1B2A4A', shadowOpacity: 0.06, shadowRadius: 14, shadowOffset: { width: 0, height: 4 }, elevation: 2 }}>
        <ColouringCanvas page={page} fills={state.fills} onFill={(regionId) => setState((s) => fillRegion(s, regionId, ink))} />
      </View>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <View style={{ flex: 1 }}>
          <Button label="Undo" tone="secondary" disabled={state.history.length === 0} onPress={() => setState(undo)} />
        </View>
        <View style={{ flex: 1 }}>
          <Button label="Clear" tone="ghost" onPress={() => setState(clearAll)} />
        </View>
      </View>
      <AppText variant="small">Your colours are saved on this phone.</AppText>
      {mass ? <Button label="Back to Mass" onPress={() => router.dismissTo('/mass-follow')} /> : null}
    </Screen>
  );
}
