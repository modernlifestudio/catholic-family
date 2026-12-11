import { router } from 'expo-router';
import { useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { Pressable, View } from 'react-native';
import { AGE_BANDS, type AgeBand } from '../content/types';
import { COUNTRIES, GOALS, SESSION_LENGTHS } from '../config/subscription';
import { LANG_OPTIONS, type LangCode } from '../i18n/lang';
import { translate } from '../i18n/strings';
import { AGE_LABELS } from '../logic/age';
import { passwordProblem } from '../features/logic';
import { cleanDisplayName, validateEmail, validatePassword, type ReminderPref } from '../logic/family';
import { previousStep, removeDraftChild } from '../logic/onboardingSteps';
import { ACCOUNT_EXISTS_MESSAGE, useFamily } from '../state/FamilyContext';
import { AppText, Banner, Button, Chip, Field, Screen } from '../components/ui';
import { useTheme } from '../theme/ThemeContext';

type DraftChild = { displayName: string; ageBand: AgeBand };

export default function Onboarding() {
  const { signUp, accountStatus } = useFamily();
  const { palette } = useTheme();
  const [step, setStep] = useState(0);
  const [parentName, setParentName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [country, setCountry] = useState('United Kingdom');
  const [language, setLanguage] = useState<LangCode>('en');
  const t = (key: string) => translate(language, key);
  const [children, setChildren] = useState<DraftChild[]>([{ displayName: '', ageBand: '5-7' }]);
  const [goals, setGoals] = useState<string[]>(['prayer']);
  const [session, setSession] = useState(10);
  const [reminder, setReminder] = useState<ReminderPref>('evening');
  const [error, setError] = useState<string | null>(null);
  const [existingEmail, setExistingEmail] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const titles = [t('ob_account'), t('ob_country'), t('ob_children'), t('ob_hopes'), t('ob_time')];

  const goBack = () => {
    setError(null);
    setExistingEmail(null);
    const target = previousStep(step);
    if (target !== 'exit') setStep(target);
    else if (router.canGoBack()) router.back();
    else router.replace('/welcome');
  };

  const removeChild = (index: number) => setChildren((current) => removeDraftChild(current, index));

  const next = async () => {
    setError(null);
    setExistingEmail(null);
    if (step === 0) {
      if (cleanDisplayName(parentName).length < 2) return setError('Add the name you want the app to use for you.');
      if (!validateEmail(email)) return setError('Enter a valid email. It stays on this device.');
      if (!validatePassword(password)) return setError('Choose a password of at least 8 characters.');
      const weak = passwordProblem(password);
      if (weak) return setError(weak);
      // BUG_CF_003 / BUG_CF_012: catch an existing account on step 1, including after a reinstall.
      setBusy(true);
      try {
        if ((await accountStatus(email)) === 'device') {
          setExistingEmail(email.trim().toLowerCase());
          return setError(ACCOUNT_EXISTS_MESSAGE);
        }
      } catch {
        // If the keychain cannot be read, signUp checks again on the last step.
      } finally {
        setBusy(false);
      }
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
    try {
      const message = await signUp({
        parentName,
        email,
        password,
        country,
        language,
        goals,
        reminder,
        sessionLengthMin: session,
        children: children.filter((child) => cleanDisplayName(child.displayName)),
      });
      if (message) {
        if (message === ACCOUNT_EXISTS_MESSAGE) {
          setExistingEmail(email.trim().toLowerCase());
          setStep(0);
        }
        setError(message);
        return;
      }
      router.replace('/(tabs)');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not finish setup. Try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen back onBack={goBack} title={titles[step]} kicker={`${t('ob_step')} ${step + 1} ${t('ob_of')} 5`}>
      {error ? <Banner tone="danger" text={error} /> : null}
      {existingEmail ? (
        <Button
          testID="onboarding-sign-in-instead"
          label={t('welcome_signin')}
          onPress={() => router.replace({ pathname: '/sign-in', params: { email: existingEmail } })}
        />
      ) : null}
      {step === 0 ? (
        <View style={{ gap: 12 }}>
          <AppText>{t('ob_intro')}</AppText>
          <Field label={t('ob_name')} value={parentName} onChangeText={setParentName} placeholder={t('ob_name_ph')} />
          <Field label={t('ob_email')} value={email} onChangeText={setEmail} keyboard="email-address" placeholder="you@example.com" />
          <Field label={t('ob_password')} value={password} onChangeText={setPassword} secure placeholder={t('ob_password_ph')} />
          <AppText variant="small">{t('ob_local')}</AppText>
        </View>
      ) : null}
      {step === 1 ? (
        <View style={{ gap: 12 }}>
          <AppText>{t('ob_country_body')}</AppText>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {COUNTRIES.map((item) => (
              <Chip key={item} label={item} selected={country === item} onPress={() => setCountry(item)} />
            ))}
          </View>
          <AppText variant="label">{t('ob_language')}</AppText>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {LANG_OPTIONS.map((item) => (
              <Chip
                key={item.code}
                testID={`onboarding-lang-${item.code}`}
                label={item.label}
                selected={language === item.code}
                onPress={() => setLanguage(item.code)}
              />
            ))}
          </View>
        </View>
      ) : null}
      {step === 2 ? (
        <View style={{ gap: 14 }}>
          <AppText>{t('ob_children_body')}</AppText>
          {children.map((child, index) => (
            <View key={index} style={{ gap: 8 }}>
              {children.length > 1 ? (
                <Pressable
                  testID={`onboarding-remove-child-${index}`}
                  accessibilityRole="button"
                  accessibilityLabel={`${t('ob_remove_child')} ${t('ob_child')} ${index + 1}`}
                  hitSlop={8}
                  onPress={() => removeChild(index)}
                  style={{ flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-end', gap: 4, paddingVertical: 2 }}
                >
                  <Ionicons name="close-circle-outline" size={18} color={palette.muted} />
                  <AppText variant="small">{t('ob_remove_child')}</AppText>
                </Pressable>
              ) : null}
              <Field
                label={`${t('ob_child')} ${index + 1}`}
                value={child.displayName}
                onChangeText={(value) =>
                  setChildren((current) => current.map((item, itemIndex) => (itemIndex === index ? { ...item, displayName: value } : item)))
                }
                placeholder={t('ob_child_ph')}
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
            label={t('ob_add_child')}
            tone="secondary"
            onPress={() => setChildren((current) => [...current, { displayName: '', ageBand: '5-7' }])}
          />
        </View>
      ) : null}
      {step === 3 ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -4 }}>
          {GOALS.map((goal) => (
            <View key={goal.id} style={{ width: '50%', padding: 4 }}>
              <Chip
                block
                label={goal.label}
                selected={goals.includes(goal.id)}
                onPress={() =>
                  setGoals((current) => (current.includes(goal.id) ? current.filter((id) => id !== goal.id) : [...current, goal.id]))
                }
              />
            </View>
          ))}
        </View>
      ) : null}
      {step === 4 ? (
        <View style={{ gap: 12 }}>
          <AppText variant="label">{t('ob_session')}</AppText>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {SESSION_LENGTHS.map((minutes) => (
              <Chip key={minutes} label={`${minutes} ${t('min')}`} selected={session === minutes} onPress={() => setSession(minutes)} />
            ))}
          </View>
          <AppText variant="label">{t('ob_reminder')}</AppText>
          <AppText variant="small">{t('ob_reminder_body')}</AppText>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {(
              [
                ['none', t('rem_none')],
                ['morning', t('rem_morning')],
                ['evening', t('rem_evening')],
                ['both', t('rem_both')],
              ] as const
            ).map(([id, label]) => (
              <Chip key={id} label={label} selected={reminder === id} onPress={() => setReminder(id)} />
            ))}
          </View>
        </View>
      ) : null}
      <Button testID="onboarding-next" label={step === 4 ? (busy ? t('saving') : t('enter_house')) : t('continue')} onPress={next} disabled={busy} />
      {step > 0 ? <Button label={t('back')} tone="ghost" onPress={goBack} /> : null}
    </Screen>
  );
}
