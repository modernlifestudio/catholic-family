import { useState } from 'react';
import { Share } from 'react-native';
import { AppText, Banner, Button, Card, Field, Screen } from '../components/ui';
import { useParentGate } from '../features/ParentGate';
import { attachReferral, inviteCode, inviteMessage, normaliseCode } from '../features/logic';
import { useT } from '../i18n/useT';
import { useFamily } from '../state/FamilyContext';

export default function InviteFamilyScreen() {
  const t = useT();
  const { family, email, updateFamily } = useFamily();
  const { requireParent } = useParentGate();
  const [typed, setTyped] = useState('');
  const [note, setNote] = useState<string | null>(null);
  if (!family || !email) return null;
  const code = inviteCode(email);
  return (
    <Screen back title={t('invite_title')} kicker="Share the app with friends and family">
      {note ? <Banner text={note} /> : null}
      <Card>
        <AppText variant="label">Your family’s invite code</AppText>
        <AppText variant="title">{code}</AppText>
        <AppText variant="small">The code is made on this iPhone and does not contain your name or email.</AppText>
        <Button testID="invite-share" label="Share invite" onPress={async () => {
          if (!(await requireParent())) return;
          try {
            await Share.share({ message: inviteMessage(code), title: 'Catholic Family' });
          } catch {
            setNote('Sharing is not available on this device.');
          }
        }} />
      </Card>
      <Card>
        <AppText variant="heading">Were you invited?</AppText>
        {family.referral?.invitedBy ? (
          <AppText>Invited with code {family.referral.invitedBy}. Thank you!</AppText>
        ) : (
          <>
            <Field testID="invite-typed" label="Invite code" value={typed} onChangeText={setTyped} placeholder="CF-XXXXXX" />
            <Button label="Save code" tone="secondary" onPress={() => {
              const clean = normaliseCode(typed);
              if (!clean) return setNote('That does not look like an invite code.');
              if (clean === code) return setNote('That is your own code.');
              updateFamily((c) => ({ ...c, referral: attachReferral(c.referral, clean, code, new Date().toISOString(), 'typed') }));
              setNote('Invite code saved.');
            }} />
          </>
        )}
      </Card>
      <AppText variant="small">Invites are a thank-you, not a sale. Nothing is unlocked by an invite code, all purchases happen through the App Store, and no personal details are shared with anyone.</AppText>
    </Screen>
  );
}
