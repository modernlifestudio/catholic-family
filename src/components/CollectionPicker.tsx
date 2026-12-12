import { View } from 'react-native';
import { COLLECTIONS, inCollection, type FavItem } from '../logic/uxWave3';
import { useCollections } from '../state/favouritesStore';
import { AppText, Chip } from './ui';

/** Save to a collection: one tap adds or removes. Saves stay on this device. */
export function CollectionPicker({ item }: { item: FavItem }) {
  const { collections, toggle } = useCollections();
  return (
    <View style={{ gap: 8 }}>
      <AppText variant="label">Save to</AppText>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {COLLECTIONS.map((c) => {
          const on = inCollection(collections, c.id, item);
          return <Chip key={c.id} label={(on ? '✓ ' : '') + c.label} selected={on} onPress={() => void toggle(c.id, item)} />;
        })}
      </View>
    </View>
  );
}
