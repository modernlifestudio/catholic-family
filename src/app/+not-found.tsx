import { router } from 'expo-router';
import { Button, EmptyState, Screen } from '../components/ui';

export default function NotFound() {
  return (
    <Screen title="Not found">
      <EmptyState title="That screen is not in the app" body="The link does not match a page in Catholic Family." />
      <Button label="Go to the start" onPress={() => router.replace('/')} />
    </Screen>
  );
}
