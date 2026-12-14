import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Redirect, router } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { SHORT_AGE } from '../components/AgeBar';
import { AppText, Chip, Screen } from '../components/ui';
import { AGE_BANDS } from '../content/types';
import { AGE_LABELS } from '../logic/age';
import { PICKER_TITLE, kidLook, needsKidPicker } from '../logic/kidPicker';
import { childLocked } from '../logic/premium';
import { askParent } from '../logic/deviceActions';
import { useFamily } from '../state/FamilyContext';
import { useTheme } from '../theme/ThemeContext';

/**
 * Build 20 Kids Space, layer one: Who's playing? Big friendly cards, one per child.
 * One tap opens that child's own space. One-child families go straight in.
 */
export default function WhoIsPlaying() {
  const { family, isPremium, setActiveChild, setAgeBand } = useFamily();
  const { palette } = useTheme();
  const [browse, setBrowse] = useState(false);
  if (!family) return null;
  if (!needsKidPicker(family)) return <Redirect href="/kid-space" />;
  return (
    <Screen back title={PICKER_TITLE} kicker="Kids Space">
      <AppText variant="small">Tap your name to start.</AppText>
      <View style={{ gap: 14 }}>
        {family.children.map((child, index) => {
          const locked = childLocked(index, isPremium);
          const look = kidLook(index);
          return (
            <Pressable
              key={child.id}
              testID={'kid-card-' + index}
              accessibilityRole="button"
              accessibilityLabel={child.displayName + ', ' + AGE_LABELS[child.ageBand] + (locked ? ', Premium' : '')}
              onPress={() => {
                // Build 22: never sell to a child; a grown-up passes the parent check first.
                if (locked) return void askParent().then((ok) => { if (ok) router.push('/paywall'); });
                setActiveChild(child.id);
                router.push('/kid-space');
              }}
              style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 16, minHeight: 104, borderRadius: 28, padding: 18, backgroundColor: look.colour, opacity: pressed ? 0.88 : 1 })}
            >
              <View style={{ width: 68, height: 68, borderRadius: 34, backgroundColor: 'rgba(255,255,255,0.75)', alignItems: 'center', justifyContent: 'center' }}>
                <AppText style={{ fontSize: 38, lineHeight: 46 }}>{look.face}</AppText>
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <AppText variant="title" color="#1B2A4A" numberOfLines={1}>{child.displayName}</AppText>
                <AppText color="#1B2A4A" style={{ fontWeight: '600' }}>{'Ages ' + SHORT_AGE[child.ageBand]}{locked ? ' · Premium' : ''}</AppText>
              </View>
              <MaterialCommunityIcons name={locked ? 'lock-outline' : 'arrow-right'} size={28} color="#1B2A4A" />
            </Pressable>
          );
        })}
      </View>
      <View style={{ alignItems: 'center' }}>
        <Chip testID="kid-browse-age" label={browse ? 'Hide ages' : 'Browse another age'} selected={browse} onPress={() => setBrowse(!browse)} />
      </View>
      {browse ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'center' }}>
          {AGE_BANDS.map((band) => (
            <Chip key={band} testID={'kid-browse-' + band} label={'Ages ' + SHORT_AGE[band]} onPress={() => { setAgeBand(band); router.push('/kid-space'); }} />
          ))}
        </View>
      ) : null}
      <AppText variant="small" color={palette.muted} style={{ textAlign: 'center' }}>Grown-ups add or change children in Parents Space.</AppText>
    </Screen>
  );
}
