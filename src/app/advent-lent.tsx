import { router } from 'expo-router';
import { AppText, Button, Card, Screen } from '../components/ui';
import { zeroPrepFor, zeroPrepLocked } from '../features/logic';
import { useT } from '../i18n/useT';
import { formatLong, localIso } from '../logic/dates';
import { useFamily } from '../state/FamilyContext';

export default function AdventLentScreen() {
  const t = useT();
  const { family, isPremium } = useFamily();
  if (!family) return null;
  const today = family.previewDate ?? localIso();
  const day = zeroPrepFor(today);
  if (!day) {
    return (
      <Screen back title={t('zero_title')}>
        <AppText>The dinner-table cards appear during Advent and Lent. Today is {formatLong(today)}.</AppText>
      </Screen>
    );
  }
  const locked = zeroPrepLocked(day, isPremium, family.ownedPacks ?? []);
  const name = day.season === 'advent' ? 'Advent' : 'Lent';
  return (
    <Screen back title={t('zero_title')} kicker={name + ' · day ' + (day.index + 1) + ' of ' + day.total}>
      <AppText variant="small">Five minutes at the dinner table. No crafts, glue or printing.</AppText>
      {locked ? (
        <Card>
          <AppText variant="heading">The rest of {name} is in the {name} pack</AppText>
          <AppText>The first week is free. The {name} pack or Premium opens every day’s card.</AppText>
          <Button label={'See what the ' + name + ' pack includes'} onPress={() => router.push({ pathname: '/pack/[id]', params: { id: day.season === 'advent' ? 'pack_advent_2026' : 'pack_lent' } })} />
        </Card>
      ) : (
        <Card>
          <AppText variant="label">1 · Read</AppText>
          <AppText variant="heading">{day.card.ref}</AppText>
          <AppText variant="small">Read it from your family Bible, or tell it in your own words.</AppText>
          <AppText variant="label">2 · Ask</AppText>
          <AppText>{day.card.ask}</AppText>
          <AppText variant="label">3 · Do</AppText>
          <AppText>{day.todo}</AppText>
          <AppText variant="label">4 · Pray</AppText>
          <AppText>{day.season === 'advent' ? 'Come, Lord Jesus. Amen.' : 'Jesus, help us turn back to you. Amen.'}</AppText>
        </Card>
      )}
    </Screen>
  );
}
