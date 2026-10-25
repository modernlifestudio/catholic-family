import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { AGE_BANDS, type AgeBand } from '../content/types';
import { COUNTRIES, GOALS, SESSION_LENGTHS } from '../config/subscription';
import { AGE_LABELS } from '../logic/age';
import { cleanDisplayName, validateEmail, validatePassword, type ReminderPref } from '../logic/family';
import { useFamily } from '../state/FamilyContext';
import { AppText, Banner, Button, Chip, Field, Screen } from '../components/ui';

type DraftChild = { displayName: string; ageBand: AgeBand };

export default function Onboarding() {
  const { signUp } = useFamily();
  const [step, setStep] = useState(0);
  const [parentName, setParentName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [country, setCountry] = useState('United Kingdom');
  const [children, setChildren] = useState<DraftChild[]>([{ displayName: '', ageBand: '5-7' }]);
  const [goals, setGoals] = useState<string[]>(['prayer']);
  const [session, setSession] = useState(10);
  const [reminder, setReminder] = useState<ReminderPref>('evening');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const titles = ['Your account', 'Home country', 'Your children', 'What you hope for', 'Time together'];

  const next = async () => {
    setError(null);
    if (step === 0) {
      if (cleanDisplayName(parentName).length < 2) return setError('Add the name you want the app to use for you.');
      if (!validateEmail(email)) return setError('Enter a valid email. It stays on this device.');
      if (!validatePassword(password)) return setError('Choose a password of at least 8 characters.');
    }
    if (step === 2) {
      if (!children.some((child) => cleanDisplayName(child.displayName))) {
        return setError('Add a display name for at least one child. A first name or nickname is enough.');
      }
    }
    if (step === 3 && goals.length === 0) return setError('Choose at least one hope. You can change this later.');
    if (step < 4) {
      setStep(step + 1);
      return;
    }
    setBusy(true);
    const message = await signUp({
      parentName,
      email,
      password,
      country,
      language: 'English',
      goals,
      reminder,
      sessionLengthMin: session,
      children: children.filter((child) => cleanDisplayName(child.displayName)),
    });
    setBusy(false);
    if (message) {
      setError(message);
      return;
    }
    router.replace('/(tabs)');
  };

  return (
    <Screen back title={titles[step]} kicker={`Step ${step + 1} of 5`}>
      {error ? <Banner tone="danger" text={error} /> : null}
      {step === 0 ? (
        <View style={{ gap: 12 }}>
          <AppText>You are the account holder. Children do not get their own logins in this version.</AppText>
          <Field label="Your name" value={parentName} onChangeText={setParentName} placeholder="How should we greet you?" />
          <Field label="Email" value={email} onChangeText={setEmail} keyboard="email-address" placeholder="you@example.com" />
          <Field label="Password" value={password} onChangeText={setPassword} secure placeholder="At least 8 characters" />
          <AppText variant="small">
            Sign-in is stored on this device (a local hash, not a live account). A later version can use a real auth service. See Settings for what that requires.
          </AppText>
        </View>
      ) : null}
      {step === 1 ? (
        <View style={{ gap: 12 }}>
          <AppText>
            The United Kingdom is the default. The liturgical dates in this library follow the USCCB calendar shipped with the content, not a separate England & Wales calculation. Confirm holy days with your diocese.
          </AppText>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {COUNTRIES.map((item) => (
              <Chip key={item} label={item} selected={country === item} onPress={() => setCountry(item)} />
            ))}
          </View>
          <AppText variant="small">Language: English. The library is English only in this version.</AppText>
        </View>
      ) : null}
      {step === 2 ? (
        <View style={{ gap: 14 }}>
          <AppText>Display names only. No dates of birth and no photos.</AppText>
          {children.map((child, index) => (
            <View key={index} style={{ gap: 8 }}>
              <Field
                label={`Child ${index + 1}`}
                value={child.displayName}
                onChangeText={(value) =>
                  setChildren((current) => current.map((item, itemIndex) => (itemIndex === index ? { ...item, displayName: value } : item)))
                }
                placeholder="Name you use at home"
              />
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                {AGE_BANDS.map((band) => (
                  <Chip
                    key={band}
                    label={AGE_LABELS[band]}
                    selected={child.ageBand === band}
                    onPress={() =>
                      setChildren((current) => current.map((item, itemIndex) => (itemIndex === index ? { ...item, ageBand: band } : item)))
                    }
                  />
                ))}
              </View>
            </View>
          ))}
          <Button
            label="Add another child"
            tone="secondary"
            onPress={() => setChildren((current) => [...current, { displayName: '', ageBand: '5-7' }])}
          />
        </View>
      ) : null}
      {step === 3 ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {GOALS.map((goal) => (
            <Chip
              key={goal.id}
              label={goal.label}
              selected={goals.includes(goal.id)}
              onPress={() =>
                setGoals((current) => (current.includes(goal.id) ? current.filter((id) => id !== goal.id) : [...current, goal.id]))
              }
            />
          ))}
        </View>
      ) : null}
      {step === 4 ? (
        <View style={{ gap: 12 }}>
          <AppText variant="label">Session length</AppText>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {SESSION_LENGTHS.map((minutes) => (
              <Chip key={minutes} label={`${minutes} min`} selected={session === minutes} onPress={() => setSession(minutes)} />
            ))}
          </View>
          <AppText variant="label">Reminder preference</AppText>
          <AppText variant="small">
            Saved on this device. Scheduled notifications need a development build; this demo stores the preference and does not send pushes.
          </AppText>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {(
              [
                ['none', 'No reminder'],
                ['morning', 'Morning'],
                ['evening', 'Evening'],
                ['both', 'Morning and evening'],
              ] as const
            ).map(([id, label]) => (
              <Chip key={id} label={label} selected={reminder === id} onPress={() => setReminder(id)} />
            ))}
          </View>
        </View>
      ) : null}
      <Button testID="onboarding-next" label={step === 4 ? (busy ? 'Saving…' : 'Enter the house') : 'Continue'} onPress={next} disabled={busy} />
      {step > 0 ? <Button label="Back" tone="ghost" onPress={() => setStep(step - 1)} /> : null}
    </Screen>
  );
}
