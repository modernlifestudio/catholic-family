import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useMemo } from 'react';
import { Pressable, View } from 'react-native';
import { AppText, Button, Screen } from '../components/ui';
import { I_SPY_ITEMS } from '../features/iSpyMass';
import { addDays, localIso, weekdayIndex } from '../logic/dates';
import { spottedOn } from '../logic/uxWave2';
import { useFamily } from '../state/FamilyContext';
import { useSpyState } from '../state/wave2Store';
import { useTheme } from '../theme/ThemeContext';
import { radius, touch } from '../theme/tokens';

/**
 * I Spy at Mass: a silent picture checklist for little ones. This screen never plays sound,
 * vibrates or counts. Tick what you spot; it resets each Sunday.
 */
export default function ISpyMass() {
  const { family, ageBand } = useFamily();
  const { palette } = useTheme();
  const today = family?.previewDate ?? localIso();
  const sunday = useMemo(() => {
    const w = weekdayIndex(today);
    return w === 0 ? today : addDays(today, 7 - w);
  }, [today]);
  const { state, toggle, clear } = useSpyState();
  const spotted = spottedOn(state, sunday);
  const little = ageBand === '2-4';
  return (
    <Screen back title="I Spy at Mass" kicker="Quiet looking, no sound">
      <AppText variant="small">Look carefully. When you spot something, tap its picture.</AppText>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
        {I_SPY_ITEMS.map((item) => {
          const on = spotted.includes(item.id);
          return (
            <Pressable
              key={item.id}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: on }}
              accessibilityLabel={item.name + '. ' + (little ? item.little : item.bigger)}
              onPress={() => toggle(sunday, item.id)}
              style={({ pressed }) => ({
                width: '47%',
                flexGrow: 1,
                minHeight: touch.toddler * 2,
                borderRadius: radius.md,
                borderWidth: 1,
                borderColor: on ? palette.success : palette.line,
                backgroundColor: on ? palette.successSoft : pressed ? palette.surfaceAlt : palette.surface,
                padding: 12,
                gap: 6,
                alignItems: 'center',
              })}
            >
              <MaterialCommunityIcons name={on ? 'check-circle' : item.icon} size={44} color={on ? palette.success : palette.gold} />
              <AppText variant="heading" color={on ? palette.successInk : palette.ink} style={{ textAlign: 'center' }}>{item.name}</AppText>
              <AppText variant="small" color={on ? palette.successInk : palette.muted} style={{ textAlign: 'center' }}>{little ? item.little : item.bigger}</AppText>
            </Pressable>
          );
        })}
      </View>
      {spotted.length ? <Button label="Start fresh" tone="ghost" onPress={() => clear(sunday)} /> : null}
    </Screen>
  );
}
