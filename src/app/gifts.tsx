import { View } from 'react-native';
import { AppText, Card, Chip, Screen } from '../components/ui';
import { ChildSwitcher } from '../components/ChildSwitcher';
import { GIFT_KINDS } from '../features/content';
import { giftEncouragement, giftsBetween, toggleGift, zeroPrepFor } from '../features/logic';
import { useT } from '../i18n/useT';
import { addDays, formatLong, localIso } from '../logic/dates';
import { ALL_CHILDREN } from '../logic/family';
import { useFamily } from '../state/FamilyContext';

export default function GiftsScreen() {
  const t = useT();
  const { family, updateFamily } = useFamily();
  if (!family) return null;
  const today = family.previewDate ?? localIso();
  const childId = family.activeChildId === ALL_CHILDREN ? family.children[0]?.id ?? ALL_CHILDREN : family.activeChildId;
  const name = family.children.find((c) => c.id === childId)?.displayName ?? '';
  const log = family.gifts ?? {};
  const todayKinds = new Set(log[childId]?.[today] ?? []);
  const season = zeroPrepFor(today);
  const from = season ? addDays(today, -season.index) : addDays(today, -29);
  const count = giftsBetween(log, childId, from, today);
  return (
    <Screen back title={t('gifts_title')} kicker={name}>
      <ChildSwitcher />
      <AppText variant="small">Jesus praised the widow who gave two small coins (Mark 12:41-44). Tick the quiet gifts given today. No points, no league tables.</AppText>
      <AppText variant="label">{formatLong(today)}</AppText>
      <View style={{ gap: 8 }}>
        {GIFT_KINDS.map((kind) => (
          <Chip key={kind.id} testID={'gift-' + kind.id} label={(todayKinds.has(kind.id) ? '✓ ' : '') + kind.label + ' · ' + kind.hint} selected={todayKinds.has(kind.id)} onPress={() => updateFamily((current) => ({ ...current, gifts: toggleGift(current.gifts ?? {}, childId, today, kind.id) }))} block />
        ))}
      </View>
      <Card>
        <AppText variant="label">{season ? (season.season === 'advent' ? 'This Advent' : 'This Lent') : 'The last 30 days'}</AppText>
        <AppText variant="title">{'●'.repeat(Math.min(count, 40)) || '○'}</AppText>
        <AppText>{giftEncouragement(count)}</AppText>
      </Card>
    </Screen>
  );
}
