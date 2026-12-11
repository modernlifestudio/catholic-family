import { useLocalSearchParams } from 'expo-router';
import { AppText, EmptyState, Screen } from '../../components/ui';
import { devotionById } from '../../prayerbook/devotions';

export default function DevotionScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const item = id ? devotionById(id) : null;
  if (!item) {
    return (
      <Screen back title="Devotions">
        <EmptyState title="Not found" body="This devotion is not in the app." />
      </Screen>
    );
  }
  return (
    <Screen back title={item.title}>
      {item.note ? <AppText variant="small">{item.note}</AppText> : null}
      {item.sections.map((section, i) => (
        <AppText key={i}>
          {section.heading ? section.heading + '\n' : ''}
          {section.paragraphs.join('\n\n')}
        </AppText>
      ))}
      {item.source ? <AppText variant="small">Source: {item.source}</AppText> : null}
    </Screen>
  );
}
