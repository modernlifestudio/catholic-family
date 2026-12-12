import { AppText, Card, Screen } from '../components/ui';

/** Honest reminders screen: this version does not send notifications. */
export default function NotificationsScreen() {
  return (
    <Screen back title="Reminders">
      <Card>
        <AppText variant="heading">No reminders in this version</AppText>
        <AppText>Catholic Family does not send notifications yet. Many families find it helps to pray at the same moment each day, such as after breakfast or at bedtime.</AppText>
      </Card>
      <AppText variant="small">If reminders arrive in a later version, they will be gentle, optional and never aimed at children.</AppText>
    </Screen>
  );
}
