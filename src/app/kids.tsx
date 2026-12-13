import { router } from 'expo-router';
import { View } from 'react-native';
import { AgeBar } from '../components/AgeBar';
import { KidTile } from '../components/Hub';
import { AppText, Screen } from '../components/ui';
import { AGE_LABELS } from '../logic/age';
import { useFamily } from '../state/FamilyContext';

/** Build 19 Kids Space: the age bar at the top, then four big tiles. Nothing for grown-ups here. */
export default function KidsSpace() {
  const { ageBand } = useFamily();
  const toddler = ageBand === '2-4';
  return (
    <Screen back title="Kids Space" kicker={AGE_LABELS[ageBand]}>
      <AgeBar label={false} />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 14 }}>
        <KidTile testID="kids-stories" icon="book-open-page-variant" title="Bible Stories" line={toddler ? 'Read together' : undefined} onPress={() => router.push('/library/stories')} />
        <KidTile testID="kids-games" icon="puzzle" title="Play Games" line={toddler ? 'Big pictures' : undefined} onPress={() => router.push('/(tabs)/games')} />
        <KidTile testID="kids-prayers" icon="hands-pray" title="Kids Prayers" line={toddler ? 'Say it together' : undefined} onPress={() => router.push('/kids-prayers')} />
        <KidTile testID="kids-saints" icon="account-heart" title="Saints" line={toddler ? 'God’s friends' : undefined} onPress={() => router.push('/saints')} />
      </View>
      <AppText variant="small" style={{ textAlign: 'center' }}>Everything here is chosen for {AGE_LABELS[ageBand].toLowerCase()}.</AppText>
    </Screen>
  );
}
