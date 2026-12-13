import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { SHORT_AGE } from '../components/AgeBar';
import { KidTile } from '../components/Hub';
import { AppText, Chip, Screen } from '../components/ui';
import { AGE_BANDS } from '../content/types';
import { AGE_LABELS } from '../logic/age';
import { activeChild } from '../logic/family';
import { kidSpaceTitle, needsKidPicker } from '../logic/kidPicker';
import { useParentGate } from '../features/ParentGate';
import { useFamily } from '../state/FamilyContext';

/** Build 20 Kids Space, layer two: one child's own space. Their name, a way back, and four huge tiles. No menu bar. */
export default function KidSpace() {
  const { family, ageBand, setAgeBand } = useFamily();
  const { requireParent } = useParentGate();
  const [ages, setAges] = useState(false);
  if (!family) return null;
  const many = needsKidPicker(family);
  const child = activeChild(family);
  const name = family.viewBand ? null : child?.displayName ?? null;
  const toddler = ageBand === '2-4';
  return (
    <Screen
      back
      backLabel={many ? 'Switch child' : undefined}
      onBack={() => (many ? (router.canGoBack() ? router.back() : router.replace('/kids')) : router.canGoBack() ? router.back() : router.replace('/'))}
      title={kidSpaceTitle(name, ageBand)}
      kicker={name ? AGE_LABELS[ageBand] : 'Kids Space'}
    >
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 14 }}>
        <KidTile testID="kids-stories" icon="book-open-page-variant" title="Bible Stories" line={toddler ? 'Read together' : undefined} onPress={() => router.push('/library/stories')} />
        <KidTile testID="kids-games" icon="puzzle" title="Play Games" line={toddler ? 'Big pictures' : undefined} onPress={() => router.push('/(tabs)/games')} />
        <KidTile testID="kids-prayers" icon="hands-pray" title="Kids Prayers" line={toddler ? 'Say it together' : undefined} onPress={() => router.push('/kids-prayers')} />
        <KidTile testID="kids-saints" icon="account-heart" title="Saints" line={toddler ? 'God’s friends' : undefined} onPress={() => router.push('/saints')} />
      </View>
      {many ? null : (
        <View style={{ flexDirection: 'row', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Chip testID="kid-change-age" label={ages ? 'Done' : 'Change age'} selected={ages} onPress={() => setAges(!ages)} />
          <Chip testID="kid-add-child" label="Add child" onPress={() => void requireParent().then((ok) => { if (ok) router.push('/family'); })} />
        </View>
      )}
      {ages ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'center' }}>
          {AGE_BANDS.map((band) => (
            <Chip key={band} testID={'kid-age-' + band} label={'Ages ' + SHORT_AGE[band]} selected={ageBand === band} onPress={() => { setAgeBand(band); setAges(false); }} />
          ))}
        </View>
      ) : null}
      <AppText variant="small" style={{ textAlign: 'center' }}>Everything here is chosen for {AGE_LABELS[ageBand].toLowerCase()}.</AppText>
    </Screen>
  );
}
