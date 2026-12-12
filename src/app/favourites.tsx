import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { AppText, Button, Card, Chip, EmptyState, Screen } from '../components/ui';
import { labelFor } from '../content/catalog';
import { COLLECTIONS, routeFor, type CollectionId } from '../logic/uxWave3';
import { useCollections } from '../state/favouritesStore';
import { useFamily } from '../state/FamilyContext';

/** Favourites: Saved, Bedtime, Sunday and Favourite Saints collections, kept on this device. */
export default function FavouritesScreen() {
  const { family, toggleSaved } = useFamily();
  const { collections, toggle } = useCollections();
  const [active, setActive] = useState<CollectionId>('saved');
  if (!family) return null;
  const items = collections[active];
  const legacy = active === 'saved' ? family.favourites : [];
  return (
    <Screen back title="Favourites" kicker="Saved on this device">
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
        {COLLECTIONS.map((c) => <Chip key={c.id} label={c.label + ' · ' + (collections[c.id].length + (c.id === 'saved' ? family.favourites.length : 0))} selected={active === c.id} onPress={() => setActive(c.id)} />)}
      </ScrollView>
      {items.length === 0 && legacy.length === 0 ? <EmptyState title="Nothing here yet" body="Use “Save to” on a prayer, saint, station or question to add it to a collection." /> : null}
      {items.map((item) => (
        <Card key={item.kind + '-' + item.id}>
          <AppText variant="heading">{item.title}</AppText>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            <Button label="Open" tone="secondary" onPress={() => router.push(routeFor(item.kind, item.id) as never)} />
            <Button label="Remove" tone="ghost" onPress={() => void toggle(active, item)} />
          </View>
        </Card>
      ))}
      {legacy.map((item) => (
        <Card key={'legacy-' + item.kind + '-' + item.id}>
          <AppText variant="heading">{labelFor(item.kind, item.id)}</AppText>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            <Button label="Open" tone="secondary" onPress={() => openLegacy(item.kind, item.id)} />
            <Button label="Remove" tone="ghost" onPress={() => toggleSaved(item)} />
          </View>
        </Card>
      ))}
    </Screen>
  );
}

function openLegacy(kind: string, id: string) {
  if (kind === 'story' || kind === 'bible') router.push({ pathname: '/story/[id]', params: { id } });
  else if (kind === 'saint') router.push({ pathname: '/saint/[id]', params: { id } });
  else if (kind === 'prayer') router.push({ pathname: '/prayer/[id]', params: { id } });
  else if (kind === 'guide') router.push({ pathname: '/guide/[id]', params: { id } });
  else if (kind === 'printable') router.push({ pathname: '/printable/[id]', params: { id } });
  else if (kind === 'quiz') router.push({ pathname: '/quiz/[id]', params: { id } });
  else if (kind === 'virtue') router.push({ pathname: '/virtue/[id]', params: { id } });
  else if (kind === 'gospel') router.push({ pathname: '/gospel/[id]', params: { id } });
}
