import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert } from 'react-native';
import { Banner, Button, Field, Screen } from '../components/ui';
import { validateEmail, validatePassword } from '../logic/family';
import { useFamily } from '../state/FamilyContext';

export default function SignIn() {
  const params = useLocalSearchParams<{ email?: string }>();
  const { signIn, forgetDeviceAccount } = useFamily();
  const [email, setEmail] = useState(typeof params.email === 'string' ? params.email : '');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    if (!validateEmail(email)) {
      setError('Enter the email you used on this iPhone.');
      return;
    }
    if (!validatePassword(password)) {
      setError('Use a password of at least 8 characters.');
      return;
    }
    setBusy(true);
    try {
      const message = await signIn(email, password);
      if (message) {
        setError(message);
        return;
      }
      router.replace('/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not sign in. Try again.');
    } finally {
      setBusy(false);
    }
  };

  const forgot = () => {
    if (!validateEmail(email)) {
      setError('Enter the email of the account first.');
      return;
    }
    const target = email.trim().toLowerCase();
    Alert.alert(
      'Start again with this email?',
      'There is no server copy, so a forgotten password cannot be reset. This removes the household saved for ' +
        target +
        ' on this iPhone so you can set it up again. App Store purchases are not affected: use Restore Purchases after setting up.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove and start again',
          style: 'destructive',
          onPress: () => {
            void forgetDeviceAccount(target).then(() => router.replace('/onboarding'));
          },
        },
      ],
    );
  };

  return (
    <Screen back title="Sign in" kicker="This iPhone">
      <Banner
        tone="gold"
        text="Your family account is kept securely on this iPhone, so you can sign in again with the same email and password after reinstalling the app. There is no server copy."
      />
      {error ? <Banner tone="danger" text={error} /> : null}
      <Field label="Email" value={email} onChangeText={setEmail} keyboard="email-address" placeholder="you@example.com" testID="sign-in-email" />
      <Field label="Password" value={password} onChangeText={setPassword} secure placeholder="At least 8 characters" testID="sign-in-password" />
      <Button testID="sign-in-submit" label={busy ? 'Checking…' : 'Sign in'} onPress={submit} disabled={busy} />
      <Button label="Forgot your password?" tone="ghost" onPress={forgot} disabled={busy} />
    </Screen>
  );
}
