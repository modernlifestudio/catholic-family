import { View } from 'react-native';
import { AppText, Chip, Screen } from '../components/ui';
import { prayers } from '../content/catalog';
import type { Routines } from '../logic/family';
import { useFamily } from '../state/FamilyContext';

const SLOTS: { key: keyof Routines; label: string }[] = [
  { key: 'morning', label: 'Morning' },
  { key: 'mealtime', label: 'Mealtimes' },
  { key: 'bedtime', label: 'Bedtime' },
];

export default function RoutinesScreen() {
  const { family, updateFamily, ageBand } = useFamily();
  if (!family) return null;
  const available = prayers.filter((prayer) => prayer.ages.includes(ageBand) || prayer.ages.includes('shared'));
  const toggle = (slot: keyof Routines, id: string) => {
    updateFamily((current) => {
      const list = current.routines[slot];
      const next = list.includes(id) ? list.filter((item) => item !== id) : [...list, id];
      return { ...current, routines: { ...current.routines, [slot]: next } };
    });
  };
  return (
    <Screen back title="Prayer routines" kicker="From the prayer library">
      <AppText>Choose prayers already in the library. This list is the family’s own, not a new devotion.</AppText>
      {SLOTS.map((slot) => (
        <View key={slot.key} style={{ gap: 8 }}>
          <AppText variant="heading">{slot.label}</AppText>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {available.map((prayer) => (
              <Chip
                key={`${slot.key}-${prayer.id}`}
                label={prayer.title}
                selected={family.routines[slot.key].includes(prayer.id)}
                onPress={() => toggle(slot.key, prayer.id)}
              />
            ))}
          </View>
        </View>
      ))}
    </Screen>
  );
}
