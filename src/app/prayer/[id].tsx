import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Image, View } from 'react-native';
import { PrayerText } from '../../components/PrayerText';
import { AppText, Banner, Button, Card, EmptyState, PremiumPanel, Screen, Sources } from '../../components/ui';
import { getPrayer, prayerLibraryNote, prompts } from '../../content/catalog';
import { langLabel, normalizeLang } from '../../i18n/lang';
import { translatedPrayer } from '../../i18n/prayers';
import { useT } from '../../i18n/useT';
import { localIso } from '../../logic/dates';
import { completedOn, tasksFor } from '../../logic/family';
import { prayerLocked } from '../../logic/premium';
import { previewText } from '../../logic/text';
import { useFamily } from '../../state/FamilyContext';
import { art } from '../../theme/art';

export default function PrayerScreen() {
  const { id, prompt } = useLocalSearchParams<{ id: string; prompt?: string }>();
  const prayer = id ? getPrayer(id) : null;
  const promptItem = prompt ? prompts.find((item) => item.id === prompt) : null;
  const { isPremium, saved, toggleSaved, markProgress, markTask, family, progressFor, childId } = useFamily();
  const [justPrayed, setJustPrayed] = useState(false);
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
  const today = family?.previewDate ?? localIso();
  // BUG_CF_004: show that the prayer was recorded, and keep showing it for the rest of the day.
  const prayedToday = justPrayed || completedOn(progressFor('prayer', prayer.id), localIso());
  const recordPrayed = () => {
    if (prayedToday) return;
    markProgress('prayer', prayer.id, 'completed');
    if (family && !tasksFor(family, childId, today).includes('prayer')) markTask(today, 'prayer');
    setJustPrayed(true);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined);
  };
  return (
    <Screen back>
      <View style={{ borderRadius: 26, overflow: 'hidden' }}>
        <Image source={art.prayer} accessibilityLabel="Morning light" style={{ width: '100%', height: 190 }} resizeMode="cover" />
      </View>
      <AppText variant="label">{prayer.shelf}</AppText>
      <AppText variant="title">{prayer.title}</AppText>
      {/rosary|fatima/.test(prayer.id) ? (
        <Card onPress={() => router.push({ pathname: '/decoder', params: { topic: 'rosary' } })}>
          <AppText variant="heading">Why do we pray it this way?</AppText>
          <AppText variant="small">Each part of the Rosary in 30 seconds</AppText>
        </Card>
      ) : null}
      {locked ? (
        <PremiumPanel />
      ) : (
        <View style={{ gap: 8 }}>
          {overlay ? <AppText variant="label">{`${t('prayer_lang_label')} ${langLabel(lang)}`}</AppText> : null}
          {!overlay && lang !== 'en' ? <AppText variant="small">{t('prayer_other_lang')}</AppText> : null}
          <PrayerText text={overlay ?? prayer.text} />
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
          testID="prayer-we-prayed"
          label={prayedToday ? t('prayed_today') : t('we_prayed')}
          icon={prayedToday ? 'checkmark-circle' : 'checkmark-circle-outline'}
          tone={prayedToday ? 'primary' : 'secondary'}
          onPress={recordPrayed}
        />
      ) : null}
      {!locked && justPrayed ? <Banner text={t('prayed_saved')} /> : null}
      <Sources scriptureRefs={prayer.scriptureRefs} cccRefs={prayer.cccRefs} sources={prayer.sources} />
    </Screen>
  );
}
