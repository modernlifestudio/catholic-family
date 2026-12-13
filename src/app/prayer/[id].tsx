import { CollectionPicker } from '../../components/CollectionPicker';
import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { PrayerText } from '../../components/PrayerText';
import { ListenButton } from '../../components/Listen';
import { AppText, Banner, Button, Card, EmptyState, PremiumPanel, Screen, Sources } from '../../components/ui';
import { getPrayer, prayerLibraryNote, prompts } from '../../content/catalog';
import { langLabel, normalizeLang } from '../../i18n/lang';
import { translatedPrayer } from '../../i18n/prayers';
import { useT } from '../../i18n/useT';
import { localIso } from '../../logic/dates';
import { completedOn, tasksFor } from '../../logic/family';
import { prayerLocked } from '../../logic/premium';
import { previewText } from '../../logic/text';
import { useToday } from '../../state/useToday';
import { useFamily } from '../../state/FamilyContext';
import { formationBridge } from '../../prayerbook/bridge';
import { bookPrayerLocked } from '../../prayerbook/library';

export default function PrayerScreen() {
  const { id, prompt } = useLocalSearchParams<{ id: string; prompt?: string }>();
  const prayer = id ? getPrayer(id) : null;
  const promptItem = prompt ? prompts.find((item) => item.id === prompt) : null;
  const { isPremium, saved, toggleSaved, markProgress, markTask, family, progressFor, childId, ageBand } = useFamily();
  const freeToday = useToday();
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
  const locked = prayerLocked(prayer.id, isPremium, freeToday.prayerId);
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
          <ListenButton id={'prayer-' + prayer.id + (overlay ? '-' + lang : '')} text={prayer.title + '. ' + (overlay ?? prayer.text)} />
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
      <CollectionPicker item={{ kind: 'prayer', id: prayer.id, title: prayer.title }} />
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
      {(() => {
        const next = formationBridge(prayer.shelf, prayer.title, ageBand, (family?.contentAccess ?? 'age-matched') === 'all-ages');
        if (!next.prayers.length) return null;
        return (
          <View style={{ gap: 8 }}>
            <AppText variant="heading">Keep praying</AppText>
            <AppText variant="small">When this prayer feels familiar, these from the Prayer Book are a good next step.</AppText>
            {next.prayers.map((item) => (
              <Card key={item.id} onPress={() => router.push({ pathname: '/prayer-book/[id]', params: { id: item.id } })}>
                <AppText variant="heading">{item.t}</AppText>
                <AppText variant="small">{bookPrayerLocked(item, isPremium) ? item.s + ' · Premium' : item.s}</AppText>
              </Card>
            ))}
            {next.chapters.map((chapter) => (
              <Button
                key={chapter.id}
                label={chapter.title}
                tone="secondary"
                onPress={() => router.push({ pathname: '/prayer-book/chapter/[id]', params: { id: chapter.id } })}
              />
            ))}
          </View>
        );
      })()}
      <Sources scriptureRefs={prayer.scriptureRefs} cccRefs={prayer.cccRefs} sources={prayer.sources} />
    </Screen>
  );
}
