import { ScrollView, View } from 'react-native';
import { AGE_BANDS } from '../content/types';
import { router } from 'expo-router';
import { ALL_CHILDREN } from '../logic/family';
import { childLocked } from '../logic/premium';
import { askParent } from '../logic/deviceActions';
import { useFamily } from '../state/FamilyContext';
import { useTheme } from '../theme/ThemeContext';
import { Pressable } from 'react-native';
import { activeChild } from '../logic/family';
import { AppText, Chip } from './ui';

export const SHORT_AGE: Record<string, string> = { '2-4': '2–4', '5-7': '5–7', '8-11': '8–11', '12-14': '12–14', '15-18': '15–18' };

/**
 * Build 18: the one-tap age bar. Children first (when there is more than one), then the five age groups.
 * One tap changes what every screen shows. No Settings, no Parent Gate.
 */
export function AgeBar({ label = true }: { label?: boolean }) {
  const { family, ageBand, setActiveChild, setAgeBand, isPremium } = useFamily();
  const { palette } = useTheme();
  if (!family) return null;
  const many = family.children.length > 1;
  return (
    <View style={{ gap: 6 }} testID="age-bar">
      {label ? <AppText variant="label">Showing for</AppText> : null}
      {many ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
          {family.children.map((child, index) => {
            const locked = childLocked(index, isPremium);
            return (
              <Chip
                key={child.id}
                testID={'age-bar-child-' + child.id}
                label={child.displayName + ' · ' + SHORT_AGE[child.ageBand] + (locked ? ' · Premium' : '')}
                selected={!locked && family.activeChildId === child.id && !family.viewBand}
                onPress={() => (locked ? void askParent().then((ok) => { if (ok) router.push('/paywall'); }) : setActiveChild(child.id))}
              />
            );
          })}
        </ScrollView>
      ) : null}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
        {AGE_BANDS.map((band) => (
          <Chip key={band} testID={'age-bar-' + band} label={'Ages ' + SHORT_AGE[band]} selected={ageBand === band} onPress={() => setAgeBand(band)} />
        ))}
      </ScrollView>
      {family.activeChildId === ALL_CHILDREN && many ? <AppText variant="small" color={palette.muted}>Everyone · showing the youngest age</AppText> : null}
    </View>
  );
}

/**
 * Build 20: one quiet line instead of a chip menu inside Kids Space screens.
 * "For Ava · Ages 5–7 · Switch" — Switch goes back to the Who's playing? layer.
 */
export function ShowingFor() {
  const { family, ageBand } = useFamily();
  const { palette } = useTheme();
  if (!family) return null;
  const child = family.viewBand ? null : activeChild(family);
  return (
    <View testID="showing-for" style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
      <AppText variant="small" style={{ flex: 1 }}>{(child ? 'For ' + child.displayName + ' · ' : '') + 'Ages ' + SHORT_AGE[ageBand]}</AppText>
      <Pressable testID="showing-for-switch" accessibilityRole="button" accessibilityLabel="Switch child or age" onPress={() => router.push('/kids')} style={{ minHeight: 48, justifyContent: 'center', paddingHorizontal: 12 }}>
        <AppText color={palette.accent} style={{ fontWeight: '700' }}>Switch</AppText>
      </Pressable>
    </View>
  );
}

/**
 * Build 23: the parents' age menu. Just the five age brackets, at the top of Parents Space screens,
 * so a parent can tailor a talk, plan or prayer to each child in the house. Never shown in Kids Space.
 */
export function ParentAgeMenu({ value, onPick }: { value?: string; onPick?: (band: (typeof AGE_BANDS)[number]) => void }) {
  const { family, ageBand, setAgeBand } = useFamily();
  if (!family) return null;
  const current = value ?? ageBand;
  return (
    <View testID="parent-age-menu" style={{ gap: 6 }}>
      <AppText variant="label">Tailor for ages</AppText>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {AGE_BANDS.map((band) => (
          <Chip key={band} testID={'parent-age-' + band} label={SHORT_AGE[band]} selected={current === band} onPress={() => (onPick ? onPick(band) : setAgeBand(band))} />
        ))}
      </View>
    </View>
  );
}
