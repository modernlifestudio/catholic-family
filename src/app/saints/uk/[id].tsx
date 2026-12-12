import { CollectionPicker } from '../../../components/CollectionPicker';
import { router, useLocalSearchParams } from 'expo-router';
import { ListenButton } from '../../../components/Listen';
import { AppText, Card, EmptyState, Screen, TextLink } from '../../../components/ui';
import { ukSaintById } from '../../../features/ukSaints';
import { formatFeast } from '../../../logic/uxWave2';
import { useTheme } from '../../../theme/ThemeContext';

/** A UK or Irish saint: a story for little ones or older children, and a family takeaway. */
export default function UkSaintScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const saint = id ? ukSaintById(id) : null;
  const { kid } = useTheme();
  if (!saint) {
    return (
      <Screen back title="Saints">
        <EmptyState title="Not found" body="This saint is not in the app." />
      </Screen>
    );
  }
  const story = kid ? saint.young : saint.older;
  return (
    <Screen back title={saint.name} kicker={formatFeast(saint.feast) + ' · ' + saint.nation}>
      <ListenButton id={'uk-saint-' + saint.id} text={saint.name + '. ' + story + ' ' + saint.takeaway} />
      <AppText>{story}</AppText>
      <Card>
        <AppText variant="label">For our family</AppText>
        <AppText>{saint.takeaway}</AppText>
        <AppText variant="small">Read together: {saint.ref}</AppText>
        <AppText>{saint.name}, pray for us.</AppText>
      </Card>
      {saint.feastNote ? <AppText variant="small">{saint.feastNote}</AppText> : null}
      <AppText variant="small">{saint.era} · Patron of {saint.patronage.join(', ')}</AppText>
      <CollectionPicker item={{ kind: 'uk-saint', id: saint.id, title: saint.name }} />
      {saint.catalogId ? <TextLink label="More stories and activities" onPress={() => router.push({ pathname: '/saint/[id]', params: { id: saint.catalogId ?? '' } })} /> : null}
    </Screen>
  );
}
