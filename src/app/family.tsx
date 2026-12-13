import { ParentOnlyScreen } from '../components/AgeGuard';
import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { ChildSwitcher } from '../components/ChildSwitcher';
import { AppText, Button, Card, Chip, Field, Screen, SectionHeader } from '../components/ui';
import { getPrayer } from '../content/catalog';
import { AGE_BANDS, type AgeBand } from '../content/types';
import { useT } from '../i18n/useT';
import { AGE_LABELS } from '../logic/age';
import { activeChild, childNote, type HouseholdRole } from '../logic/family';
import { useParentGate } from '../features/ParentGate';
import { ADD_CHILD_PREMIUM_MESSAGE, useFamily } from '../state/FamilyContext';

export default function FamilyScreen() {
  return (
    <ParentOnlyScreen title="Family">
      <FamilyScreenInner />
    </ParentOnlyScreen>
  );
}

function FamilyScreenInner() {
  const { family, addChild, updateChild, removeChild, ageBand, setChildNote, addHouseholdMember, removeHouseholdMember } = useFamily();
  const t = useT();
  const { requireParent } = useParentGate();
  const [name, setName] = useState('');
  const [band, setBand] = useState<AgeBand>('5-7');
  const [message, setMessage] = useState<string | null>(null);
  const [memberName, setMemberName] = useState('');
  const [role, setRole] = useState<HouseholdRole>('parent');
  if (!family) return null;
  const child = activeChild(family);
  const completed = Object.values(family.progress).filter((item) => item.status === 'completed').length;
  const started = Object.values(family.progress).length;

  return (
    <Screen back title={t('more_family')} kicker={family.parentName}>
      <ChildSwitcher />
      <Card>
        <AppText variant="label">{t('family_progress')}</AppText>
        <AppText variant="heading">
          {completed} · {started}
        </AppText>
        <AppText variant="small">
          {child
            ? `${child.displayName} ${t('active_child')} (${AGE_LABELS[child.ageBand]}).`
            : `${t('youngest_band')} ${ageBand}.`}
        </AppText>
        <Button testID="family-progress" label={t('family_see')} tone="secondary" onPress={() => router.push('/progress')} />
      </Card>

      <SectionHeader title={t('family_children')} />
      {family.children.map((profile) => (
        <Card key={profile.id}>
          <Field
            label={t('display_name')}
            value={profile.displayName}
            onChangeText={(value) => updateChild(profile.id, value, profile.ageBand)}
          />
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
            {AGE_BANDS.map((option) => (
              <Chip
                key={option}
                label={AGE_LABELS[option]}
                selected={profile.ageBand === option}
                onPress={() => updateChild(profile.id, profile.displayName, option)}
              />
            ))}
          </View>
          <Field
            label={t('family_note')}
            value={childNote(family, profile.id)}
            onChangeText={(value) => setChildNote(profile.id, value)}
            placeholder={t('family_note_ph')}
            multiline
          />
          {family.children.length > 1 ? (
            <Button label={t('family_remove')} tone="danger" onPress={async () => { if (await requireParent()) removeChild(profile.id); }} />
          ) : null}
        </Card>
      ))}
      <Card>
        <AppText variant="heading">{t('family_add')}</AppText>
        <Field label={t('display_name')} value={name} onChangeText={setName} placeholder={t('ob_child_ph')} />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {AGE_BANDS.map((option) => (
            <Chip key={option} label={AGE_LABELS[option]} selected={band === option} onPress={() => setBand(option)} />
          ))}
        </View>
        {message ? <AppText variant="small">{message}</AppText> : null}
        {message === ADD_CHILD_PREMIUM_MESSAGE ? <Button label="See Premium" tone="secondary" onPress={() => router.push('/paywall')} /> : null}
        <Button
          testID="family-add-child"
          label={t('family_add_button')}
          onPress={() => {
            const result = addChild(name, band);
            setMessage(result);
            if (!result) setName('');
          }}
        />
      </Card>

      <SectionHeader title={t('family_household')} />
      <AppText variant="small">{t('family_household_body')}</AppText>
      {(family.household ?? []).map((member) => (
        <Card key={member.id}>
          <AppText variant="heading">{member.displayName}</AppText>
          <AppText variant="small">{t(`role_${member.role}`)}</AppText>
          <Button label={t('family_remove_member')} tone="ghost" onPress={() => removeHouseholdMember(member.id)} />
        </Card>
      ))}
      <Card>
        <Field label={t('family_member')} value={memberName} onChangeText={setMemberName} placeholder={t('ob_name_ph')} />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {(['parent', 'grandparent', 'other'] as const).map((option) => (
            <Chip key={option} label={t(`role_${option}`)} selected={role === option} onPress={() => setRole(option)} />
          ))}
        </View>
        <Button
          testID="family-add-member"
          label={t('family_add_button')}
          tone="secondary"
          onPress={() => {
            const result = addHouseholdMember(memberName, role);
            setMessage(result);
            if (!result) setMemberName('');
          }}
        />
      </Card>

      <SectionHeader title={t('family_fav')} action={t('family_open')} onAction={() => router.push('/favourites')} />
      <AppText variant="small">
        {family.favourites.length ? `${family.favourites.length} ${t('family_saved')}` : t('family_nothing_saved')}
      </AppText>

      <SectionHeader title={t('family_routines')} action={t('family_edit')} onAction={() => router.push('/routines')} />
      <Card>
        <AppText>
          {t('morning')}: {names(family.routines.morning, t('family_none'))}
        </AppText>
        <AppText>
          {t('mealtimes')}: {names(family.routines.mealtime, t('family_none'))}
        </AppText>
        <AppText>
          {t('bedtime')}: {names(family.routines.bedtime, t('family_none'))}
        </AppText>
      </Card>
      <Button label={t('family_settings')} tone="secondary" onPress={() => router.push('/settings')} />
    </Screen>
  );
}

function names(ids: string[], empty: string): string {
  if (!ids.length) return empty;
  return ids.map((id) => getPrayer(id)?.title ?? id.replace(/-/g, ' ')).join(', ');
}
