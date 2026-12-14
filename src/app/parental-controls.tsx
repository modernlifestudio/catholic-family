import { useState } from 'react';
import { AppText, Banner, Button, Card, Chip, Field, Screen } from '../components/ui';
import { ParentCheck, useParentGate } from '../features/ParentGate';
import { pinMaterial, validPin } from '../features/logic';
import { useT } from '../i18n/useT';
import { useFamily } from '../state/FamilyContext';
import { hashPassword } from '../state/storage';

export default function ParentalControlsScreen() {
  const t = useT();
  const { family, email, updateFamily } = useFamily();
  const { isOpen, markOpen } = useParentGate();
  const [ok, setOk] = useState(isOpen());
  const [pin, setPin] = useState('');
  const [note, setNote] = useState<string | null>(null);
  if (!family) return null;
  // Build 23: works without a linked account; the PIN is then tied to this device.
  const key = email ?? 'this-device';
  if (!ok) {
    return (
      <Screen back title={t('pc_title')}>
        <ParentCheck onDone={(passed) => { if (passed) { markOpen(); setOk(true); } }} />
      </Screen>
    );
  }
  const controls = family.parentControls ?? {};
  return (
    <Screen back title={t('pc_title')} kicker="For parents and guardians">
      {note ? <Banner text={note} /> : null}
      <Card>
        <AppText variant="heading">Always protected</AppText>
        <AppText variant="small">A parent check is always needed before: buying a subscription, opening Settings, removing a child profile, deleting the account, and opening any link, email or share sheet that leaves the app.</AppText>
        <AppText variant="small">Children have no logins, cannot message anyone, and see only content for the age band a parent chooses.</AppText>
      </Card>
      <Card>
        <AppText variant="heading">Parent PIN</AppText>
        <AppText variant="small">{controls.pinHash ? 'A 4-digit PIN is set. It replaces the maths question.' : 'No PIN yet. The check uses a grown-up maths question.'}</AppText>
        <Field testID="pc-pin" label="New 4-digit PIN" value={pin} onChangeText={(v) => setPin(v.replace(/\D/g, '').slice(0, 4))} secure keyboard="number-pad" />
        <Button testID="pc-pin-save" label="Save PIN" onPress={async () => {
          if (!validPin(pin)) return setNote('Choose 4 digits that are not all the same or a simple run like 1234.');
          const pinHash = await hashPassword(key, pinMaterial(key, pin));
          updateFamily((c) => ({ ...c, parentControls: { ...(c.parentControls ?? {}), pinHash } }));
          setPin('');
          setNote('Parent PIN saved.');
        }} />
        {controls.pinHash ? <Button label="Remove PIN" tone="ghost" onPress={() => { updateFamily((c) => ({ ...c, parentControls: { ...(c.parentControls ?? {}), pinHash: undefined } })); setNote('PIN removed.'); }} /> : null}
      </Card>
      <Card>
        <AppText variant="heading">Ask when the app opens</AppText>
        <AppText variant="small">Useful when a child uses this iPhone alone.</AppText>
        <Chip testID="pc-lock-on" label="On" selected={Boolean(controls.lockOnOpen)} onPress={() => updateFamily((c) => ({ ...c, parentControls: { ...(c.parentControls ?? {}), lockOnOpen: true } }))} />
        <Chip testID="pc-lock-off" label="Off" selected={!controls.lockOnOpen} onPress={() => updateFamily((c) => ({ ...c, parentControls: { ...(c.parentControls ?? {}), lockOnOpen: false } }))} />
      </Card>
      <Card>
        <AppText variant="heading">Content by age</AppText>
        <AppText variant="small">Settings › Content access keeps each child to their own age band. Change a child’s band in Family.</AppText>
      </Card>
    </Screen>
  );
}
