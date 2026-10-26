import { useLocalSearchParams } from 'expo-router';
import { Image, View } from 'react-native';
import { AppText, Banner, Button, EmptyState, PremiumPanel, Screen, Sources } from '../../components/ui';
import { getPrayer, prayerLibraryNote, prompts } from '../../content/catalog';
import { langLabel, normalizeLang } from '../../i18n/lang';
import { translatedPrayer } from '../../i18n/prayers';
import { useT } from '../../i18n/useT';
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
  const t = useT();
  const lang = normalizeLang(family?.language);
  if (!prayer) {
    return (
      <Screen back title="Prayer">
        <EmptyState title="Prayer not found" body="It is not in the shared prayer library." />
      </Screen>
    );
  }
  const locked = prayerLocked(prayer.id, isPremium);
  const overlay = translatedPrayer(prayer.id, lang);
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
        <View style={{ gap: 8 }}>
          {overlay ? <AppText variant="label">{`${t('prayer_lang_label')} ${langLabel(lang)}`}</AppText> : null}
          {!overlay && lang !== 'en' ? <AppText variant="small">{t('prayer_other_lang')}</AppText> : null}
          <AppText style={{ fontSize: 20, lineHeight: 32, color: colors.ink }}>{overlay ?? prayer.text}</AppText>
        </View>
      )}
      {!locked && promptItem ? (
        <View style={{ gap: 8 }}>
          <AppText variant="heading">Today</AppText>
          <AppText>{previewText(promptItem.intention, 400)}</AppText>
          <AppText>{previewText(promptItem.reflection, 400)}</AppText>
        </View>
      ) : null}
      {overlay ? null : <Banner text={prayer.libraryNote || prayerLibraryNote} />}
      <Button
        label={isSaved ? t('saved') : t('save')}
        icon={isSaved ? 'heart' : 'heart-outline'}
        tone={isSaved ? 'primary' : 'secondary'}
        onPress={() => toggleSaved({ kind: 'prayer', id: prayer.id })}
      />
      {!locked ? (
        <Button
          label={t('we_prayed')}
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
