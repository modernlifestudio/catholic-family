import { router } from 'expo-router';
import { useState } from 'react';
import { Share } from 'react-native';
import { AppText, Banner, Button, Card, Chip, Field, Screen } from '../components/ui';
import { YearSwitcher } from '../components/YearSwitcher';
import { PREVIEW_DATES, SESSION_LENGTHS } from '../config/subscription';
import { formatLong, isIsoDate } from '../logic/dates';
import { useFamily } from '../state/FamilyContext';

export default function SettingsScreen() {
  const {
    family,
    email,
    isPremium,
    setSubscription,
    setPreviewDate,
    setContentAccess,
    setSessionLength,
    signOut,
    exportPayload,
    deleteAccount,
  } = useFamily();
  const [customDate, setCustomDate] = useState('');
  const [confirm, setConfirm] = useState('');
  const [note, setNote] = useState<string | null>(null);
  if (!family || !email) return null;

  return (
    <Screen back title="Settings" kicker={email}>
      <Card>
        <AppText variant="heading">{family.parentName}</AppText>
        <AppText variant="small">
          {family.country} · {family.language} · {family.children.length} {family.children.length === 1 ? 'child' : 'children'}
        </AppText>
      </Card>

      <AppText variant="heading">Lectionary year</AppText>
      <AppText variant="small">
        Auto follows the device date, or the preview date: Year A is 30 Nov 2025 – 22 Nov 2026, Year B is 29 Nov 2026 – 21 Nov 2027, Year C is 28 Nov 2027 – 26 Nov 2028. These are the USCCB Sunday cycles in this library.
      </AppText>
      <YearSwitcher />
      <AppText variant="small">
        Years A and C in this library are an approved draft, waiting for a human theological review. Children do not see that label. It stays here and in Content preview.
      </AppText>

      <AppText variant="heading">Preview a library date</AppText>
      <AppText variant="small">Pick a Sunday inside Year A, B, or C. Auto will follow that date.</AppText>
      <Chip label="Use the device date" selected={!family.previewDate} onPress={() => setPreviewDate(null)} />
      {PREVIEW_DATES.map((item) => (
        <Chip key={item.id} label={item.label} selected={family.previewDate === item.id} onPress={() => setPreviewDate(item.id)} />
      ))}
      <Field label="Custom date (YYYY-MM-DD)" value={customDate} onChangeText={setCustomDate} placeholder="2026-12-25" />
      <Button
        label="Use custom date"
        tone="secondary"
        onPress={() => {
          if (!isIsoDate(customDate)) {
            setNote('Use a real calendar date in the form YYYY-MM-DD.');
            return;
          }
          setPreviewDate(customDate);
          setNote(`Preview set to ${formatLong(customDate)}.`);
        }}
      />

      <AppText variant="heading">Demo Premium</AppText>
      <Banner text="This switch does not bill anyone. It unlocks the library on this device so you can review Premium screens." />
      <Button
        label={isPremium ? 'Premium demo is on' : 'Turn on Premium demo'}
        onPress={() =>
          setSubscription(
            isPremium
              ? { plan: 'free', status: 'free', renewsOrExpiresOn: null }
              : { plan: 'annual', status: 'active', renewsOrExpiresOn: null },
          )
        }
      />

      <AppText variant="heading">Content access</AppText>
      <Chip label="Match the active child’s age" selected={family.contentAccess === 'age-matched'} onPress={() => setContentAccess('age-matched')} />
      <Chip label="Show every age band" selected={family.contentAccess === 'all-ages'} onPress={() => setContentAccess('all-ages')} />

      <AppText variant="heading">Session length</AppText>
      {SESSION_LENGTHS.map((minutes) => (
        <Chip key={minutes} label={`${minutes} minutes`} selected={family.sessionLengthMin === minutes} onPress={() => setSessionLength(minutes)} />
      ))}

      <Button label="Notifications" tone="secondary" onPress={() => router.push('/notifications')} />
      <Button label="Subscription" tone="secondary" onPress={() => router.push('/subscription')} />
      <Button label="Privacy, help, and deletion" tone="secondary" onPress={() => router.push('/privacy')} />
      <Button label="Content preview" tone="secondary" onPress={() => router.push('/admin')} />

      <Button
        label="Export family data"
        tone="secondary"
        onPress={async () => {
          const payload = exportPayload();
          try {
            await Share.share({ message: payload, title: 'Catholic Family export' });
          } catch {
            setNote('Sharing is not available here. The export is ready, but this platform did not open a share sheet.');
          }
        }}
      />
      <AppText variant="heading">Delete this account</AppText>
      <AppText variant="small">Type DELETE to remove the family stored on this device. This does not contact a server.</AppText>
      <Field label="Confirmation" value={confirm} onChangeText={setConfirm} placeholder="DELETE" />
      <Button
        label="Delete account"
        tone="danger"
        onPress={async () => {
          if (confirm !== 'DELETE') {
            setNote('Type DELETE in capitals to confirm.');
            return;
          }
          await deleteAccount();
          router.replace('/welcome');
        }}
      />
      <Button
        label="Sign out"
        tone="ghost"
        onPress={async () => {
          await signOut();
          router.replace('/welcome');
        }}
      />
      {note ? <AppText>{note}</AppText> : null}
      <AppText variant="small">Catholic Family 1.0.0 · library on device</AppText>
    </Screen>
  );
}
