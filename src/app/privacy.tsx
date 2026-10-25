import { router } from 'expo-router';
import { AppText, Button, Card, Screen } from '../components/ui';

export default function PrivacyScreen() {
  return (
    <Screen back title="Privacy and help" kicker="Draft for this demo">
      <Card>
        <AppText variant="heading">What stays on this device</AppText>
        <AppText>
          A parent name, email, a password hash, children’s display names, age bands, country, goals, favourites, and progress. No date of birth, no photo, no precise location, and no child-to-child messaging.
        </AppText>
      </Card>
      <Card>
        <AppText variant="heading">What this demo does not do</AppText>
        <AppText>
          It does not run a server, sell data, show ads, or track children. Account deletion removes the local record. Before a public launch, publish a privacy policy, complete a UK GDPR and Age Appropriate Design Code review, and move accounts off the device.
        </AppText>
      </Card>
      <Card>
        <AppText variant="heading">Religious content</AppText>
        <AppText>
          Entries keep the review status from the library. Most are approved drafts pending human theological review. The app does not invent saint quotations. Where a prayer text points you to the Roman Missal, use the Missal.
        </AppText>
      </Card>
      <Card>
        <AppText variant="heading">Help</AppText>
        <AppText>A support email is not configured yet. Add one before release. For faith questions beyond the library, ask a priest or catechist.</AppText>
      </Card>
      <Button label="Export or delete in Settings" onPress={() => router.push('/settings')} />
      <AppText variant="small">These controls are free. They are not part of the subscription.</AppText>
    </Screen>
  );
}
