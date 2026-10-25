import { router } from 'expo-router';
import { View } from 'react-native';
import { AppText, Button, Card, EmptyState, Screen } from '../components/ui';
import { labelFor } from '../content/catalog';
import { useFamily } from '../state/FamilyContext';

export default function FavouritesScreen() {
  const { family, toggleSaved } = useFamily();
  if (!family) return null;
  return (
    <Screen back title="Favourites">
      {family.favourites.length === 0 ? (
        <EmptyState title="Nothing saved yet" body="Use the heart on a story, saint, prayer, or guide. Saves stay on this device." />
      ) : null}
      {family.favourites.map((item) => (
        <Card key={`${item.kind}-${item.id}`}>
          <AppText variant="label">{item.kind}</AppText>
          <AppText variant="heading">{labelFor(item.kind, item.id)}</AppText>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
            <Button label="Open" tone="secondary" onPress={() => openItem(item.kind, item.id)} />
            <Button label="Remove" tone="ghost" onPress={() => toggleSaved(item)} />
          </View>
        </Card>
      ))}
    </Screen>
  );
}

function openItem(kind: string, id: string) {
  if (kind === 'story' || kind === 'bible') router.push({ pathname: '/story/[id]', params: { id } });
  else if (kind === 'saint') router.push({ pathname: '/saint/[id]', params: { id } });
  else if (kind === 'prayer') router.push({ pathname: '/prayer/[id]', params: { id } });
  else if (kind === 'guide') router.push({ pathname: '/guide/[id]', params: { id } });
  else if (kind === 'printable') router.push({ pathname: '/printable/[id]', params: { id } });
  else if (kind === 'quiz') router.push({ pathname: '/quiz/[id]', params: { id } });
  else if (kind === 'virtue') router.push({ pathname: '/virtue/[id]', params: { id } });
  else if (kind === 'gospel') router.push({ pathname: '/gospel/[id]', params: { id } });
}
