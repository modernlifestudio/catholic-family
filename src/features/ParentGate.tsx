import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Linking from 'expo-linking';
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { Modal, ScrollView, View } from 'react-native';
import { AppText, Button, Field } from '../components/ui';
import { useT } from '../i18n/useT';
import { localIso } from '../logic/dates';
import { setExternalGuard } from '../logic/deviceActions';
import { useFamily } from '../state/FamilyContext';
import { getPasswordHash, hashPassword } from '../state/storage';
import { colors } from '../theme/tokens';
import {
  attachReferral,
  checkChallenge,
  GATE_COOLDOWN_MS,
  GATE_MAX_TRIES,
  gateStillOpen,
  inviteCode,
  mathChallenge,
  pendingStillValid,
  pinMaterial,
  referralFromUrl,
} from './logic';

export const PENDING_REFERRAL_KEY = 'catholic-family-pending-referral-v1';

type GateValue = { requireParent: () => Promise<boolean>; isOpen: () => boolean; markOpen: () => void };
const GateContext = createContext<GateValue>({ requireParent: async () => true, isOpen: () => true, markOpen: () => undefined });
export const useParentGate = () => useContext(GateContext);

export async function savePendingReferral(code: string): Promise<void> {
  await AsyncStorage.setItem(PENDING_REFERRAL_KEY, JSON.stringify({ code, at: new Date().toISOString() })).catch(() => undefined);
}

/** Parental controls, referral capture, and the optional lock when the app opens. */
export function FeatureProvider({ children }: { children: ReactNode }) {
  const { family, email, updateFamily } = useFamily();
  const unlockedAt = useRef<number | null>(null);
  const [pending, setPending] = useState<((ok: boolean) => void) | null>(null);
  const [openPassed, setOpenPassed] = useState(false);

  const isOpen = useCallback(() => gateStillOpen(unlockedAt.current, Date.now()), []);
  const markOpen = useCallback(() => {
    unlockedAt.current = Date.now();
  }, []);
  const requireParent = useCallback(
    () => (isOpen() ? Promise.resolve(true) : new Promise<boolean>((resolve) => setPending(() => resolve))),
    [isOpen],
  );

  useEffect(() => {
    setExternalGuard(requireParent);
    return () => setExternalGuard(null);
  }, [requireParent]);

  const url = Linking.useURL();
  useEffect(() => {
    const code = referralFromUrl(url);
    if (code) void savePendingReferral(code);
  }, [url]);

  const onboarded = family?.onboarded ?? false;
  useEffect(() => {
    if (!email || !onboarded) return;
    void AsyncStorage.getItem(PENDING_REFERRAL_KEY)
      .then((raw) => {
        if (!raw) return;
        const saved = JSON.parse(raw) as { code?: string; at?: string };
        if (saved.code && saved.at && pendingStillValid(saved.at, localIso())) {
          updateFamily((current) => ({
            ...current,
            referral: attachReferral(current.referral, saved.code ?? null, inviteCode(email), saved.at ?? '', 'link'),
          }));
        }
        return AsyncStorage.removeItem(PENDING_REFERRAL_KEY);
      })
      .catch(() => undefined);
  }, [email, onboarded, updateFamily]);

  const lockOnOpen = Boolean(family?.parentControls?.lockOnOpen) && !openPassed;
  return (
    <GateContext.Provider value={{ requireParent, isOpen, markOpen }}>
      {children}
      <Modal visible={Boolean(pending) || lockOnOpen} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => {
        pending?.(false);
        setPending(null);
      }}>
        <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={{ padding: 24, gap: 14, paddingTop: 48 }} keyboardShouldPersistTaps="handled">
          <ParentCheck
            allowCancel={!lockOnOpen || Boolean(pending)}
            onDone={(ok) => {
              if (ok) {
                markOpen();
                setOpenPassed(true);
              }
              pending?.(ok);
              setPending(null);
            }}
          />
        </ScrollView>
      </Modal>
    </GateContext.Provider>
  );
}

/** The parent check itself: the parent PIN when one is set, otherwise a grown-up maths question. */
export function ParentCheck({ onDone, allowCancel = true }: { onDone: (ok: boolean) => void; allowCancel?: boolean }) {
  const { family, email } = useFamily();
  const t = useT();
  const [challenge, setChallenge] = useState(() => mathChallenge());
  const [typed, setTyped] = useState('');
  const [tries, setTries] = useState(0);
  const [waitUntil, setWaitUntil] = useState(0);
  const [usePassword, setUsePassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const pinHash = family?.parentControls?.pinHash;
  const mode = usePassword ? 'password' : pinHash ? 'pin' : 'math';

  const fail = () => {
    const next = tries + 1;
    setTries(next);
    setTyped('');
    setChallenge(mathChallenge());
    if (next >= GATE_MAX_TRIES) {
      setWaitUntil(Date.now() + GATE_COOLDOWN_MS);
      setTries(0);
      setError('Too many tries. Wait a minute and try again.');
    } else setError(t('pc_wrong'));
  };

  const submit = async () => {
    if (Date.now() < waitUntil) return setError('Too many tries. Wait a minute and try again.');
    if (mode === 'math') return checkChallenge(challenge, typed) ? onDone(true) : fail();
    const key = email ?? 'this-device';
    if (mode === 'pin') return (await hashPassword(key, pinMaterial(key, typed.trim()))) === pinHash ? onDone(true) : fail();
    if (!email) return fail();
    const stored = await getPasswordHash(email);
    return stored && stored === (await hashPassword(email, typed)) ? onDone(true) : fail();
  };

  return (
    <View style={{ gap: 14 }} testID="parent-gate">
      <AppText variant="label">{t('pc_title')}</AppText>
      <AppText variant="title">{t('pc_check')}</AppText>
      <AppText variant="small">This keeps purchases, settings, removing a child and links that leave the app with a parent.</AppText>
      {mode === 'math' ? (
        <AppText variant="heading">
          {t('pc_answer')}: {challenge.question} = ?
        </AppText>
      ) : null}
      <Field
        testID="parent-gate-input"
        label={mode === 'pin' ? t('pc_pin') : mode === 'password' ? 'Account password' : 'Answer'}
        value={typed}
        onChangeText={setTyped}
        secure={mode !== 'math'}
        keyboard={mode === 'password' ? undefined : 'number-pad'}
      />
      {error ? <AppText color={colors.danger}>{error}</AppText> : null}
      <Button testID="parent-gate-continue" label={t('pc_continue')} onPress={() => void submit()} />
      {mode === 'pin' ? <Button label="Forgot the PIN? Use the account password" tone="ghost" onPress={() => { setUsePassword(true); setTyped(''); setError(null); }} /> : null}
      {allowCancel ? <Button label={t('pc_cancel')} tone="secondary" onPress={() => onDone(false)} /> : null}
    </View>
  );
}
