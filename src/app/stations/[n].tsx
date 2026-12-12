import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { CollectionPicker } from '../../components/CollectionPicker';
import { ListenButton } from '../../components/Listen';
import { StationEmblem } from '../../components/StationEmblem';
import { AppText, Button, Card, EmptyState, Screen, Segmented } from '../../components/ui';
import { STATIONS, STATIONS_CLOSING, stationAt } from '../../features/stations';
import { stepTo } from '../../logic/uxWave3';
import { useTheme } from '../../theme/ThemeContext';

/** One station at a time, with a sticky Back and Next. */
export default function StationScreen() {
  const { n } = useLocalSearchParams<{ n: string }>();
  const { kid } = useTheme();
  const [band, setBand] = useState<'young' | 'older'>(kid ? 'young' : 'older');
  const number = Number(n) || 1;
  const station = stationAt(number);
  if (!station) {
    return (
      <Screen back title="Stations of the Cross">
        <EmptyState title="Not found" body="This station is not in the app." />
      </Screen>
    );
  }
  const total = STATIONS.length;
  const go = (delta: number) => router.replace({ pathname: '/stations/[n]', params: { n: String(stepTo(number, delta, total)) } });
  const reflection = band === 'young' ? station.young : station.older;
  const spoken = 'Station ' + station.n + '. ' + station.title + '. ' + reflection + ' Let us pray. ' + station.prayer;
  return (
    <Screen
      back
      title={station.title}
      kicker={'Station ' + station.n + ' of ' + total}
      footer={
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <View style={{ flex: 1 }}>
            <Button label="Back" tone="secondary" icon="chevron-back" disabled={number <= 1} onPress={() => go(-1)} />
          </View>
          <View style={{ flex: 1 }}>
            {number < total ? <Button label="Next" icon="chevron-forward" onPress={() => go(1)} /> : <Button label="Finish" onPress={() => router.back()} />}
          </View>
        </View>
      }
    >
      <View style={{ alignItems: 'center' }}>
        <StationEmblem kind={station.emblem} size={kid ? 150 : 120} />
      </View>
      <Segmented options={[{ id: 'young', label: 'Ages 2–7' }, { id: 'older', label: 'Ages 8+' }]} value={band} onChange={setBand} />
      <Card>
        <AppText variant="label">Read together: {station.ref}</AppText>
        <AppText>{reflection}</AppText>
        <AppText variant="label">Family prayer</AppText>
        <AppText>{station.prayer}</AppText>
        <ListenButton id={'station-' + station.n + '-' + band} text={spoken} />
      </Card>
      {number === total ? <Card><AppText variant="label">Closing prayer</AppText><AppText>{STATIONS_CLOSING}</AppText></Card> : null}
      <CollectionPicker item={{ kind: 'station', id: String(station.n), title: 'Station ' + station.n + ': ' + station.title }} />
      <AppText variant="small">Catechism {station.ccc.join(', ')}</AppText>
    </Screen>
  );
}
