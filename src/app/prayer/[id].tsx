import { useLocalSearchParams } from 'expo-router';
import { Image, View } from 'react-native';
import { AppText, Banner, Button, EmptyState, PremiumPanel, Screen, Sources } from '../../components/ui';
import { getPrayer, prayerLibraryNote, prompts } from '../../content/catalog';
import { prayerLocked } from '../../logic/premium';
import { previewText } from '../../logic/text';
import { useFamily } from '../../state/FamilyContext';
import { art } from '../../theme/art';
import { colors } from '../../theme/tokens';

export default function PrayerScreen() {
  const { id, prompt } = useLocalSearchParams<{ id: string; prompt?: string }>();
  const prayer = id ? getPrayer(id) : null;
  const promptItem = prompt ? prompts.find((item) => item.id === prompt) : null;
  const { isPremium, saved, toggleSaved, markProgress, markTask, family } = useFamily();
  if (!prayer) {
    return (
      <Screen back title="Prayer">
        <EmptyState title="Prayer not found" body="It is not in the shared prayer library." />
      </Screen>
    );
  }
  const locked = prayerLocked(prayer.id, isPremium);
  const isSaved = saved({ kind: 'prayer', id: prayer.id });
  return (
    <Screen back>
      <View style={{ borderRadius: 26, overflow: 'hidden' }}>
        <Image source={art.prayer} accessibilityLabel="Morning light" style={{ width: '100%', height: 190 }} resizeMode="cover" />
      </View>
      <AppText variant="label">{prayer.shelf}</AppText>
      <AppText variant="title">{prayer.title}</AppText>
      {locked ? (
        <PremiumPanel />
      ) : (
        <AppText style={{ fontSize: 20, lineHeight: 32, color: colors.ink }}>{prayer.text}</AppText>
      )}
      {!locked && promptItem ? (
        <View style={{ gap: 8 }}>
          <AppText variant="heading">Today</AppText>
          <AppText>{previewText(promptItem.intention, 400)}</AppText>
          <AppText>{previewText(promptItem.reflection, 400)}</AppText>
        </View>
      ) : null}
      <Banner text={prayer.libraryNote || prayerLibraryNote} />
      <Button
        label={isSaved ? 'Saved' : 'Save'}
        icon={isSaved ? 'heart' : 'heart-outline'}
        tone={isSaved ? 'primary' : 'secondary'}
        onPress={() => toggleSaved({ kind: 'prayer', id: prayer.id })}
      />
      {!locked ? (
        <Button
          label="We prayed this"
          tone="secondary"
          onPress={() => {
            markProgress('prayer', prayer.id, 'completed');
            if (family?.previewDate) markTask(family.previewDate, 'prayer');
          }}
        />
      ) : null}
      <Sources scriptureRefs={prayer.scriptureRefs} cccRefs={prayer.cccRefs} sources={prayer.sources} />
    </Screen>
  );
}
