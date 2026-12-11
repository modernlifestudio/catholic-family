import { ScrollView } from 'react-native';
import { useParentGate } from '../features/ParentGate';
import { switchNeedsParent } from '../logic/ageScope';
import { ALL_CHILDREN } from '../logic/family';
import { useFamily } from '../state/FamilyContext';
import { Chip } from './ui';

/** Switching to another child, or to Everyone, goes through the Parent Gate so a child cannot change their own age group. */
export function ChildSwitcher() {
  const { family, setActiveChild } = useFamily();
  const { requireParent } = useParentGate();
  if (!family) return null;
  const choose = async (id: string) => {
    if (!switchNeedsParent(family.activeChildId, id)) return;
    if (await requireParent()) setActiveChild(id);
  };
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
      {family.children.map((child) => (
        <Chip key={child.id} label={child.displayName} selected={family.activeChildId === child.id} onPress={() => void choose(child.id)} />
      ))}
      {family.children.length > 1 ? (
        <Chip label="Everyone" selected={family.activeChildId === ALL_CHILDREN} onPress={() => void choose(ALL_CHILDREN)} />
      ) : null}
    </ScrollView>
  );
}
