import { router } from 'expo-router';
import { useState } from 'react';
import { Share } from 'react-native';
import { AppText, Button, Card, Chip, Field, Screen } from '../components/ui';
import { YearSwitcher } from '../components/YearSwitcher';
import { DEVELOPER_WEBSITE, SUPPORT_EMAIL } from '../config/offers';
import { PREVIEW_DATES, SESSION_LENGTHS } from '../config/subscription';
import { LANG_OPTIONS } from '../i18n/lang';
import { useT } from '../i18n/useT';
import { formatLong, isIsoDate } from '../logic/dates';
import { contactSupport, openExternal, reviewApp, shareApp } from '../logic/deviceActions';
import { familyLanguage, type Appearance } from '../logic/family';
import { ParentCheck, useParentGate } from '../features/ParentGate';
import { useFamily } from '../state/FamilyContext';

export default function SettingsScreen() {
  const {
    family,
    email,
    setPreviewDate,
    setContentAccess,
    setSessionLength,
    setAppearance,
    setLanguage,
    signOut,
    exportPayload,
    deleteAccount,
    restorePurchases,
  } = useFamily();
  const t = useT();
  const [customDate, setCustomDate] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const gate = useParentGate();
  const [parentOk, setParentOk] = useState(gate.isOpen());
  if (!family || !email) return null;
  // Guideline 2.3.6: Settings, purchases, deletion and outside links sit behind the parent check.
  if (!parentOk) {
    return (
      <Screen back title={t('settings')}>
        <ParentCheck onDone={(ok) => { if (ok) { gate.markOpen(); setParentOk(true); } else router.back(); }} />
      </Screen>
    );
  }
  const appearance: Appearance = family.appearance ?? 'system';
  const language = familyLanguage(family);

  return (
    <Screen back title={t('settings')} kicker={email}>
      <Card>
        <AppText variant="heading">{family.parentName}</AppText>
        <AppText variant="small">
          {family.country} · {LANG_OPTIONS.find((item) => item.code === language)?.label} · {family.children.length}
        </AppText>
      </Card>

      <Button testID="settings-parental" label={t('pc_title')} onPress={() => router.push('/parental-controls')} />
      <Button testID="settings-invite" label={t('invite_title')} tone="secondary" onPress={() => router.push('/invite-family')} />

      <AppText variant="heading">{t('appearance')}</AppText>
      <Chip testID="appearance-system" label={t('appearance_system')} selected={appearance === 'system'} onPress={() => setAppearance('system')} />
      <Chip testID="appearance-light" label={t('appearance_light')} selected={appearance === 'light'} onPress={() => setAppearance('light')} />
      <Chip testID="appearance-dark" label={t('appearance_dark')} selected={appearance === 'dark'} onPress={() => setAppearance('dark')} />

      <AppText variant="heading">{t('language')}</AppText>
      {LANG_OPTIONS.map((item) => (
        <Chip key={item.code} testID={`lang-${item.code}`} label={item.label} selected={language === item.code} onPress={() => setLanguage(item.code)} />
      ))}

      <Button testID="settings-contact" label={t('contact')} onPress={() => void contactSupport()} />
      <AppText variant="small">
        {t('contact_body')} {SUPPORT_EMAIL}
      </AppText>
      <Button testID="settings-website" label={t('website')} tone="secondary" onPress={() => void openExternal(DEVELOPER_WEBSITE)} />
      <AppText variant="small">{DEVELOPER_WEBSITE}</AppText>
      <Button
        testID="settings-share"
        label={t('share_app')}
        tone="secondary"
        onPress={async () => {
          const opened = await shareApp();
          if (!opened) setNote(t('note_share'));
        }}
      />
      <Button testID="settings-review" label={t('review_app')} tone="secondary" onPress={() => void reviewApp()} />
      <AppText variant="small">{t('review_body')}</AppText>
      <Button
        testID="settings-restore"
        label={t('restore')}
        tone="secondary"
        onPress={() => {
          setNote(null);
          void restorePurchases().then((result) => {
            if (result.status === 'restored' && result.grants.length > 0) setNote(t('sub_restore_ok'));
            else if (result.status === 'restored') setNote(t('sub_restore_none'));
            else if (result.status === 'unavailable' || result.status === 'error') setNote(result.message);
          });
        }}
      />

      <AppText variant="heading">{t('settings_lectionary')}</AppText>
      <AppText variant="small">{t('settings_lectionary_body')}</AppText>
      <YearSwitcher />

      <AppText variant="heading">{t('settings_preview')}</AppText>
      <AppText variant="small">{t('settings_preview_body')}</AppText>
      <Chip label={t('settings_device_date')} selected={!family.previewDate} onPress={() => setPreviewDate(null)} />
      {PREVIEW_DATES.map((item) => (
        <Chip key={item.id} label={item.label} selected={family.previewDate === item.id} onPress={() => setPreviewDate(item.id)} />
      ))}
      <Field label={t('settings_custom')} value={customDate} onChangeText={setCustomDate} placeholder="2026-12-25" />
      <Button
        label={t('settings_use_custom')}
        tone="secondary"
        onPress={() => {
          if (!isIsoDate(customDate)) {
            setNote(t('note_bad_date'));
            return;
          }
          setPreviewDate(customDate);
          setNote(`${t('note_preview')} ${formatLong(customDate)}.`);
        }}
      />

      <AppText variant="heading">{t('content_access')}</AppText>
      <Chip label={t('age_matched')} selected={family.contentAccess === 'age-matched'} onPress={() => setContentAccess('age-matched')} />
      <Chip label={t('all_ages')} selected={family.contentAccess === 'all-ages'} onPress={() => setContentAccess('all-ages')} />

      <AppText variant="heading">{t('session_length')}</AppText>
      {SESSION_LENGTHS.map((minutes) => (
        <Chip
          key={minutes}
          label={`${minutes} ${t('minutes')}`}
          selected={family.sessionLengthMin === minutes}
          onPress={() => setSessionLength(minutes)}
        />
      ))}

      <Button label={t('notifications')} tone="secondary" onPress={() => router.push('/notifications')} />
      <Button label={t('subscription')} tone="secondary" onPress={() => router.push('/subscription')} />
      <Button label={t('shop')} tone="secondary" onPress={() => router.push('/shop')} />
      <Button label={t('privacy')} tone="secondary" onPress={() => router.push('/privacy')} />
      <Button label={t('about_library')} tone="secondary" onPress={() => router.push('/admin')} />
      <Button label={t('more_family')} tone="secondary" onPress={() => router.push('/(tabs)/family')} />

      <Button
        label={t('export')}
        tone="secondary"
        onPress={async () => {
          try {
            await Share.share({ message: exportPayload(), title: 'Catholic Family' });
          } catch {
            setNote(t('note_share'));
          }
        }}
      />
      <AppText variant="heading">{t('delete_title')}</AppText>
      <AppText variant="small">{t('delete_body')}</AppText>
      {confirmDelete ? (
        <Button
          testID="settings-delete-confirm"
          label={t('delete_confirm')}
          tone="danger"
          onPress={async () => {
            await deleteAccount();
            router.replace('/welcome');
          }}
        />
      ) : (
        <Button testID="settings-delete" label={t('delete_button')} tone="danger" onPress={() => setConfirmDelete(true)} />
      )}
      <Button
        label={t('sign_out')}
        tone="ghost"
        onPress={async () => {
          await signOut();
          router.replace('/welcome');
        }}
      />
      {note ? <AppText>{note}</AppText> : null}
      <AppText variant="small">Catholic Family 1.0.0</AppText>
    </Screen>
  );
}
