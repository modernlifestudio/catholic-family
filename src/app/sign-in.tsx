import { router } from 'expo-router';
import { useState } from 'react';
import { Banner, Button, Field, Screen } from '../components/ui';
import { validateEmail, validatePassword } from '../logic/family';
import { useFamily } from '../state/FamilyContext';

export default function SignIn() {
  const { signIn } = useFamily();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    if (!validateEmail(email)) {
      setError('Enter the email you used on this device.');
      return;
    }
    if (!validatePassword(password)) {
      setError('Passwords on this demo are at least 8 characters.');
      return;
    }
    setBusy(true);
    const message = await signIn(email, password);
    setBusy(false);
    if (message) {
      setError(message);
      return;
    }
    router.replace('/');
  };

  return (
    <Screen back title="Sign in" kicker="This device">
      <Banner
        tone="gold"
        text="Accounts in this version live on the device only. There is no server to recover a forgotten password."
      />
      {error ? <Banner tone="danger" text={error} /> : null}
      <Field label="Email" value={email} onChangeText={setEmail} keyboard="email-address" placeholder="you@example.com" />
      <Field label="Password" value={password} onChangeText={setPassword} secure placeholder="At least 8 characters" />
      <Button label={busy ? 'Checking…' : 'Sign in'} onPress={submit} disabled={busy} />
    </Screen>
  );
}
