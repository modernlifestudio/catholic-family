import { router } from 'expo-router';
import { markFirstOpen } from './trial';
import { useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { Pressable, View } from 'react-native';
import { AGE_BANDS, type AgeBand } from '../content/types';
import { COUNTRIES, GOALS, SESSION_LENGTHS } from '../config/subscription';
import { LANG_OPTIONS, type LangCode } from '../i18n/lang';
import { translate } from '../i18n/strings';
import { AGE_LABELS } from '../logic/age';
import { cleanDisplayName } from '../logic/family';
import { ONBOARDING_STEPS, previousStep, removeDraftChild } from '../logic/onboardingSteps';
import { useFamily } from '../state/FamilyContext';
import { AppText, Banner, Button, Chip, Field, Screen } from '../components/ui';
import { useTheme } from '../theme/ThemeContext';

const ONBOARDING_ORDER = [2, 3, 1, 4] as const;

type DraftChild = { displayName: string; ageBand: AgeBand };

/** Wave 2: onboarding never asks for an email or password. Families start straight away. */
export default function Onboarding() {
  const { startLocal } = useFamily();
  const { palette } = useTheme();
  const [step, setStep] = useState(0);
  const [parentName, setParentName] = useState('');
  const [country, setCountry] = useState('United Kingdom');
  const [language, setLanguage] = useState<LangCode>('en');
  const t = (key: string) => translate(language, key);
  const [children, setChildren] = useState<DraftChild[]>([{ displayName: '', ageBand: '5-7' }]);
  const [goals, setGoals] = useState<string[]>(['prayer']);
  const [session, setSession] = useState(10);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const last = ONBOARDING_STEPS - 1;

  const stage = ONBOARDING_ORDER[step];
  const titles = [t('ob_account'), t('ob_country'), t('ob_children'), t('ob_hopes'), t('ob_time')];

  const goBack = () => {
    setError(null);
    const target = previousStep(step);
    if (target !== 'exit') setStep(target);
    else if (router.canGoBack()) router.back();
    else router.replace('/welcome');
  };

  const removeChild = (index: number) => setChildren((current) => removeDraftChild(current, index));

  const finish = async (useDraft: boolean) => {
    setBusy(true);
    try {
      markFirstOpen();
      await startLocal(
        useDraft
          ? { parentName, country, language, goals, sessionLengthMin: session, children: children.filter((child) => cleanDisplayName(child.displayName)) }
          : {},
      );
      router.replace('/trial');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not finish setup. Try again.');
    } finally {
      setBusy(false);
    }
  };

  const next = async () => {
    setError(null);
    if (stage === 3 && goals.length === 0) return setError('Choose at least one hope. You can change this later.');
    if (step < last) {
      setStep(step + 1);
      return;
    }
    await finish(true);
  };

  return (
    <Screen back onBack={goBack} title={titles[stage]} kicker={t('ob_step') + ' ' + (step + 1) + ' ' + t('ob_of') + ' ' + ONBOARDING_STEPS}>
      {error ? <Banner tone="danger" text={error} /> : null}
      {stage === 1 ? (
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
      {stage === 2 ? (
        <View style={{ gap: 14 }}>
          <AppText>{t('ob_children_body')}</AppText>
          {children.map((child, index) => (
            <View key={index} style={{ gap: 8 }}>
              {children.length > 1 ? (
                <Pressable
                  testID={`onboarding-remove-child-${index}`}
                  accessibilityRole="button"
                  accessibilityLabel={`${t('ob_remove_child')} ${t('ob_child')} ${index + 1}`}
                  onPress={() => removeChild(index)}
                  style={{ flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-end', gap: 4, minHeight: 44, paddingHorizontal: 8 }}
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
      {stage === 3 ? (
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
      {stage === 4 ? (
        <View style={{ gap: 12 }}>
          <Field label="Your name (optional)" value={parentName} onChangeText={setParentName} placeholder={t('ob_name_ph')} />
          <AppText variant="small">Everything is saved on this device. You can add an email later in Settings if you want to sign in after reinstalling.</AppText>
          <AppText variant="label">{t('ob_session')}</AppText>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {SESSION_LENGTHS.map((minutes) => (
              <Chip key={minutes} label={`${minutes} ${t('min')}`} selected={session === minutes} onPress={() => setSession(minutes)} />
            ))}
          </View>
        </View>
      ) : null}
      <Button testID="onboarding-next" label={step === last ? (busy ? t('saving') : t('enter_house')) : t('continue')} onPress={next} disabled={busy} />
      {step === 0 ? <Button testID="onboarding-skip" label="Skip and start now" tone="ghost" onPress={() => void finish(false)} disabled={busy} /> : null}
      {step > 0 ? <Button label={t('back')} tone="ghost" onPress={goBack} /> : null}
    </Screen>
  );
}
