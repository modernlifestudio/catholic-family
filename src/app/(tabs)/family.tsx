import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { ChildSwitcher } from '../../components/ChildSwitcher';
import { AppText, Button, Card, Chip, Field, Screen, SectionHeader } from '../../components/ui';
import { AGE_BANDS, type AgeBand } from '../../content/types';
import { AGE_LABELS } from '../../logic/age';
import { activeChild } from '../../logic/family';
import { getPrayer } from '../../content/catalog';
import { useFamily } from '../../state/FamilyContext';

export default function FamilyScreen() {
  const { family, addChild, updateChild, removeChild, ageBand } = useFamily();
  const [name, setName] = useState('');
  const [band, setBand] = useState<AgeBand>('5-7');
  const [message, setMessage] = useState<string | null>(null);
  if (!family) return null;
  const child = activeChild(family);
  const completed = Object.values(family.progress).filter((item) => item.status === 'completed').length;
  const started = Object.values(family.progress).length;

  return (
    <Screen title="My Family" kicker={family.parentName}>
      <ChildSwitcher />
      <Card>
        <AppText variant="label">Progress on this device</AppText>
        <AppText variant="heading">
          {completed} completed · {started} opened
        </AppText>
        <AppText variant="small">
          {child ? `${child.displayName} is the active child (${AGE_LABELS[child.ageBand]}).` : `Everyone uses the youngest band, ages ${ageBand}.`}
        </AppText>
        <Button label="See progress" tone="secondary" onPress={() => router.push('/progress')} />
      </Card>

      <SectionHeader title="Children" />
      {family.children.map((profile) => (
        <Card key={profile.id}>
          <Field
            label="Display name"
            value={profile.displayName}
            onChangeText={(value) => updateChild(profile.id, value, profile.ageBand)}
          />
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
            {AGE_BANDS.map((option) => (
              <Chip key={option} label={AGE_LABELS[option]} selected={profile.ageBand === option} onPress={() => updateChild(profile.id, profile.displayName, option)} />
            ))}
          </View>
          {family.children.length > 1 ? (
            <Button label="Remove this child" tone="danger" onPress={() => removeChild(profile.id)} />
          ) : null}
        </Card>
      ))}
      <Card>
        <AppText variant="heading">Add a child</AppText>
        <Field label="Display name" value={name} onChangeText={setName} placeholder="Nickname is enough" />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {AGE_BANDS.map((option) => (
            <Chip key={option} label={AGE_LABELS[option]} selected={band === option} onPress={() => setBand(option)} />
          ))}
        </View>
        {message ? <AppText variant="small">{message}</AppText> : null}
        <Button
          label="Add"
          onPress={() => {
            const result = addChild(name, band);
            setMessage(result);
            if (!result) setName('');
          }}
        />
      </Card>

      <SectionHeader title="Favourites" action="Open" onAction={() => router.push('/favourites')} />
      <AppText variant="small">{family.favourites.length ? `${family.favourites.length} saved` : 'Nothing saved yet. Hearts on stories and prayers stay on this device.'}</AppText>

      <SectionHeader title="Routines" action="Edit" onAction={() => router.push('/routines')} />
      <Card>
        <AppText>Morning: {names(family.routines.morning)}</AppText>
        <AppText>Mealtimes: {names(family.routines.mealtime)}</AppText>
        <AppText>Bedtime: {names(family.routines.bedtime)}</AppText>
      </Card>
      <Button label="Settings and account" tone="secondary" onPress={() => router.push('/settings')} />
    </Screen>
  );
}

function names(ids: string[]): string {
  if (!ids.length) return 'None chosen';
  return ids.map((id) => getPrayer(id)?.title ?? id).join(', ');
}
