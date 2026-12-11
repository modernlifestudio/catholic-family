import { router } from 'expo-router';
import { AppText, Card, Screen, SectionHeader } from '../../components/ui';
import { devotionGroups } from '../../prayerbook/devotions';

export default function DevotionsScreen() {
  return (
    <Screen back title="Novenas, litanies and saints">
      {devotionGroups().map((group) => (
        <Section key={group.title} title={group.title} items={group.items} />
      ))}
    </Screen>
  );
}

function Section({ title, items }: { title: string; items: { id: string; title: string }[] }) {
  return (
    <>
      <SectionHeader title={title} />
      {items.map((item) => (
        <Card key={item.id} onPress={() => router.push({ pathname: '/devotions/[id]', params: { id: item.id } })}>
          <AppText variant="heading">{item.title}</AppText>
        </Card>
      ))}
    </>
  );
}
