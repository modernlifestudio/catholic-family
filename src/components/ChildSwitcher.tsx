import { ScrollView, View } from 'react-native';
import { ALL_CHILDREN, activeChild } from '../logic/family';
import { useFamily } from '../state/FamilyContext';
import { Chip } from './ui';

export function ChildSwitcher() {
  const { family, setActiveChild } = useFamily();
  if (!family) return null;
  const current = activeChild(family);
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
      {family.children.map((child) => (
        <Chip
          key={child.id}
          label={child.displayName}
          selected={family.activeChildId === child.id}
          onPress={() => setActiveChild(child.id)}
        />
      ))}
      {family.children.length > 1 ? (
        <Chip label="Everyone" selected={family.activeChildId === ALL_CHILDREN} onPress={() => setActiveChild(ALL_CHILDREN)} />
      ) : null}
      <View style={{ width: 4 }} accessibilityElementsHidden>
        {current ? null : null}
      </View>
    </ScrollView>
  );
}
