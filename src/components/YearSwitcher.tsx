import { View } from 'react-native';
import { Chip } from './ui';
import { familyYear, type LectionaryYear } from '../logic/family';
import { useFamily } from '../state/FamilyContext';

const OPTIONS: { id: LectionaryYear; label: string }[] = [
  { id: 'auto', label: 'Auto' },
  { id: 'A', label: 'Year A' },
  { id: 'B', label: 'Year B' },
  { id: 'C', label: 'Year C' },
];

export function YearSwitcher() {
  const { family, setLectionaryYear } = useFamily();
  if (!family) return null;
  const current = familyYear(family);
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
      {OPTIONS.map((option) => (
        <Chip key={option.id} label={option.label} selected={current === option.id} onPress={() => setLectionaryYear(option.id)} />
      ))}
    </View>
  );
}
