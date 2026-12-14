import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { SHORT_AGE } from '../components/AgeBar';
import { KidTile } from '../components/Hub';
import { AppText, Chip, LockDot, Screen } from '../components/ui';
import { AGE_BANDS } from '../content/types';
import { zeroPrepFor } from '../features/logic';
import { AGE_LABELS } from '../logic/age';
import { localIso } from '../logic/dates';
import { activeChild } from '../logic/family';
import { kidSpaceTiles, kidSpaceTitle, needsKidPicker, type KidTileSpec } from '../logic/kidPicker';
import { extraLocked, proRouteLocked } from '../logic/premium';
import { useParentGate } from '../features/ParentGate';
import { useFamily } from '../state/FamilyContext';
import { useToday } from '../state/useToday';
import { useTheme } from '../theme/ThemeContext';

type Icon = keyof typeof MaterialCommunityIcons.glyphMap;

/**
 * Build 21 child's space: their name, a way back, then every age-appropriate activity as big tiles.
 * The everyday eight come first; the rest sit under "More for [name]". No menu bar.
 */
export default function KidSpace() {
  const { family, ageBand, setAgeBand, isPremium } = useFamily();
  const { requireParent } = useParentGate();
  const { palette } = useTheme();
  const today = useToday();
  const [ages, setAges] = useState(false);
  if (!family) return null;
  const many = needsKidPicker(family);
  const child = activeChild(family);
  const name = family.viewBand ? null : child?.displayName ?? null;
  const inSeason = !!zeroPrepFor(family.previewDate ?? localIso());
  const { main, more } = kidSpaceTiles(ageBand, inSeason);
  const open = (tile: KidTileSpec) => {
    if (tile.href === ':saint') {
      if (today.saint) router.push({ pathname: '/saint/[id]', params: { id: today.saint.id, ofDay: '1' } });
      else router.push('/saints');
      return;
    }
    if (tile.href === ':story') {
      if (today.storyId) router.push({ pathname: '/story/[id]', params: { id: today.storyId } });
      else router.push('/library/stories');
      return;
    }
    router.push(tile.href as never);
  };
  const locked = (tile: KidTileSpec) => extraLocked(tile.href, isPremium, family.tasted);
  /** Build 22: a Premium extra that still has its one free try. */
  const freeTry = (tile: KidTileSpec) => proRouteLocked(tile.href, isPremium) && !locked(tile);
  return (
    <Screen
      back
      backLabel={many ? 'Switch child' : undefined}
      onBack={() => (many ? (router.canGoBack() ? router.back() : router.replace('/kids')) : router.canGoBack() ? router.back() : router.replace('/'))}
      title={kidSpaceTitle(name, ageBand)}
      kicker={name ? AGE_LABELS[ageBand] : 'Kids Space'}
    >
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 14 }} testID="kid-main-tiles">
        {main.map((tile) => (
          <KidTile key={tile.id} testID={'kids-' + tile.id} icon={tile.icon as Icon} title={tile.title} line={tile.id === 'saint-of-day' && today.saint ? today.saint.name : tile.line} onPress={() => open(tile)} />
        ))}
      </View>
      {more.length ? (
        <View style={{ gap: 10 }} testID="kid-more">
          <AppText variant="heading">{'More for ' + (name ?? AGE_LABELS[ageBand].toLowerCase())}</AppText>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
            {more.map((tile) => (
              <Pressable
                key={tile.id}
                testID={'kids-' + tile.id}
                accessibilityRole="button"
                accessibilityLabel={tile.title + '. ' + tile.line + (locked(tile) ? '. Premium' : '')}
                onPress={() => open(tile)}
                style={({ pressed }) => ({ width: '47%', flexGrow: 1, minHeight: 104, borderRadius: 22, borderWidth: 1, borderColor: palette.line, backgroundColor: pressed ? palette.surfaceAlt : palette.surface, padding: 14, gap: 6 })}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                  <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: palette.goldSoft, alignItems: 'center', justifyContent: 'center' }}>
                    <MaterialCommunityIcons name={tile.icon as Icon} size={24} color={palette.gold} />
                  </View>
                  {locked(tile) ? <LockDot /> : freeTry(tile) ? <AppText variant="label" color={palette.sage}>Free try</AppText> : null}
                </View>
                <AppText variant="heading" style={{ fontSize: 17, lineHeight: 22 }}>{tile.title}</AppText>
                <AppText variant="small" numberOfLines={2}>{tile.line}</AppText>
              </Pressable>
            ))}
          </View>
        </View>
      ) : null}
      {many ? null : (
        <View style={{ flexDirection: 'row', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Chip testID="kid-change-age" label={ages ? 'Done' : 'Change age'} selected={ages} onPress={() => setAges(!ages)} />
          <Chip testID="kid-add-child" label="Add child" onPress={() => void requireParent().then((ok) => { if (ok) router.push('/family'); })} />
        </View>
      )}
      {ages ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'center' }}>
          {AGE_BANDS.map((band) => (
            <Chip key={band} testID={'kid-age-' + band} label={'Ages ' + SHORT_AGE[band]} selected={ageBand === band} onPress={() => { setAgeBand(band); setAges(false); }} />
          ))}
        </View>
      ) : null}
      <AppText variant="small" style={{ textAlign: 'center' }}>Everything here is chosen for {AGE_LABELS[ageBand].toLowerCase()}.</AppText>
    </Screen>
  );
}
