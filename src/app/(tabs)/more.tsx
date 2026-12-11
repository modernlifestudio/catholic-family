import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ChildSwitcher } from '../../components/ChildSwitcher';
import { YearSwitcher } from '../../components/YearSwitcher';
import { AppText, Button, Card, Screen } from '../../components/ui';
import { useT } from '../../i18n/useT';
import { useFamily } from '../../state/FamilyContext';

export default function MoreScreen() {
  const { family } = useFamily();
  const t = useT();
  if (!family) return null;
  return (
    <Screen title={t('tab_more')} kicker={family.parentName}>
      <ChildSwitcher />
      <AppText variant="heading">{t('more_sunday')}</AppText>
      <AppText variant="small">{t('more_sunday_body')}</AppText>
      <YearSwitcher />
      <Card onPress={() => router.push('/(tabs)/family')}>
        <AppText variant="heading">{t('more_family')}</AppText>
        <AppText variant="small">{t('more_family_sub')}</AppText>
      </Card>
      <Card onPress={() => router.push('/faith-plan')}>
        <AppText variant="heading">{t('faith_plan')}</AppText>
        <AppText variant="small">{t('plan_short')} · {t('plan_long')}</AppText>
      </Card>
      <Card onPress={() => router.push('/plan')}>
        <AppText variant="heading">{t('more_plan')}</AppText>
        <AppText variant="small">{t('more_plan_sub')}</AppText>
      </Card>
      <Card onPress={() => router.push('/favourites')}>
        <AppText variant="heading">{t('more_fav')}</AppText>
        <AppText variant="small">{t('more_fav_sub')}</AppText>
      </Card>
      <Card onPress={() => router.push('/progress')}>
        <AppText variant="heading">{t('more_progress')}</AppText>
        <AppText variant="small">{t('more_progress_sub')}</AppText>
      </Card>
      <Card onPress={() => router.push('/routines')}>
        <AppText variant="heading">{t('more_routines')}</AppText>
        <AppText variant="small">{t('more_routines_sub')}</AppText>
      </Card>
      <Card onPress={() => router.push('/(tabs)/parent')}>
        <AppText variant="heading">{t('more_parent')}</AppText>
        <AppText variant="small">{t('more_parent_sub')}</AppText>
      </Card>
      <Card onPress={() => router.push('/shop')}>
        <AppText variant="heading">{t('more_shop')}</AppText>
        <AppText variant="small">{t('more_shop_sub')}</AppText>
      </Card>
      <Card onPress={() => router.push('/(tabs)/discover')}>
        <AppText variant="heading">{t('more_search')}</AppText>
        <AppText variant="small">{t('more_search_sub')}</AppText>
      </Card>
      <AppText variant="heading">{t('family_life')}</AppText>
      <Card onPress={() => router.push('/capsule')}>
        <AppText variant="heading">{t('capsule_title')}</AppText>
        <AppText variant="small">Family intentions and a Year of Grace recap</AppText>
      </Card>
      <Card onPress={() => router.push('/gifts')}>
        <AppText variant="heading">{t('gifts_title')}</AppText>
        <AppText variant="small">Quiet daily gifts of patience, help and kindness</AppText>
      </Card>
      <Card onPress={() => router.push('/invite-family')}>
        <AppText variant="heading">{t('invite_title')}</AppText>
        <AppText variant="small">Share the app with your invite code</AppText>
      </Card>
      <Button testID="more-parental" label={t('pc_title')} tone="secondary" onPress={() => router.push('/parental-controls')} />
      <Button label={t('settings')} tone="secondary" onPress={() => router.push('/settings')} />
      <Button label={t('subscription')} tone="secondary" onPress={() => router.push('/subscription')} />
      <SessionTimer minutes={family.sessionLengthMin} />
    </Screen>
  );
}

function SessionTimer({ minutes }: { minutes: number }) {
  const t = useT();
  const [left, setLeft] = useState<number | null>(null);
  useEffect(() => {
    if (left == null || left <= 0) return;
    const timer = setTimeout(() => setLeft(left - 1), 1000);
    return () => clearTimeout(timer);
  }, [left]);
  return (
    <Card>
      <AppText variant="label">{t('session')}</AppText>
      {left == null ? (
        <Button label={`${t('session_start')} · ${minutes}`} tone="secondary" onPress={() => setLeft(minutes * 60)} />
      ) : left <= 0 ? (
        <AppText>{t('session_pause')}</AppText>
      ) : (
        <AppText variant="heading">
          {Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}
        </AppText>
      )}
    </Card>
  );
}
