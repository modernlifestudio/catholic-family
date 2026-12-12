import { router } from 'expo-router';
import { AppText, Button, ListGroup, ListRow, Screen } from '../../components/ui';
import { STATIONS, STATIONS_OPENING } from '../../features/stations';

/** Family Stations of the Cross: fourteen short stops, one at a time. */
export default function StationsIndex() {
  return (
    <Screen back title="Stations of the Cross" kicker="Walk with Jesus">
      <AppText>{STATIONS_OPENING}</AppText>
      <Button label="Begin at Station 1" icon="walk-outline" onPress={() => router.push({ pathname: '/stations/[n]', params: { n: '1' } })} />
      <ListGroup title="The fourteen stations">
        {STATIONS.map((s) => (
          <ListRow key={s.n} title={s.n + '. ' + s.title} body={s.ref} onPress={() => router.push({ pathname: '/stations/[n]', params: { n: String(s.n) } })} />
        ))}
      </ListGroup>
      <AppText variant="small">Many parishes pray the Stations on Fridays in Lent. You can pray them at home at any time.</AppText>
    </Screen>
  );
}
