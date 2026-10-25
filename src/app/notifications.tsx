import { AppText, Banner, Button, Screen } from '../components/ui';
import type { ReminderPref } from '../logic/family';
import { useFamily } from '../state/FamilyContext';

const OPTIONS: { id: ReminderPref; label: string }[] = [
  { id: 'none', label: 'No reminder' },
  { id: 'morning', label: 'Morning' },
  { id: 'evening', label: 'Evening' },
  { id: 'both', label: 'Morning and evening' },
];

export default function NotificationsScreen() {
  const { family, setReminder } = useFamily();
  if (!family) return null;
  return (
    <Screen back title="Notifications" kicker="Parent controlled">
      <Banner text="The preference is saved on this device. Local scheduling needs a development build with expo-notifications, which is not included in this Expo Go demo, so nothing will buzz." />
      {OPTIONS.map((option) => (
        <Button
          key={option.id}
          label={family.reminder === option.id ? `${option.label} · saved` : option.label}
          tone={family.reminder === option.id ? 'primary' : 'secondary'}
          onPress={() => setReminder(option.id, option.id !== 'none')}
        />
      ))}
      <AppText variant="small">
        Reminders are gentle. This app does not use streaks, competitive alerts, or notifications aimed at children.
      </AppText>
    </Screen>
  );
}
