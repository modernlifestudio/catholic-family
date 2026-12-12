import { router } from 'expo-router';
import { AppText, ListGroup, ListRow, Screen } from '../../components/ui';
import { SEASONAL_BUNDLES } from '../../printables/seasonalBundles';

/** Seasonal A4 printable bundles. Printing always asks a parent first. */
export default function SeasonPrintablesIndex() {
  return (
    <Screen back title="Printables by season" kicker="Designed A4 bundles">
      <AppText variant="small">Each bundle has four one-page sheets for different ages. A parent check comes before printing or sharing.</AppText>
      <ListGroup>
        {SEASONAL_BUNDLES.map((b) => (
          <ListRow key={b.id} icon="print-outline" title={b.title} body={b.season + ' · ' + b.sheets.length + ' sheets'} onPress={() => router.push({ pathname: '/season-printables/[id]', params: { id: b.id } })} />
        ))}
      </ListGroup>
    </Screen>
  );
}
