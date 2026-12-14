import { router, usePathname } from 'expo-router';
import { useEffect } from 'react';
import { tasteRouteFor } from '../logic/premium';
import { View } from 'react-native';
import { syncReminders } from '../logic/notify';
import { proRouteLocked } from '../logic/premium';
import { keepTrialReminder } from '../state/conversionStore';
import { DEFAULT_REMINDERS } from '../logic/reminders';
import { useFamily } from '../state/FamilyContext';
import { useTheme } from '../theme/ThemeContext';
import { Button, PremiumPanel, Screen } from './ui';

/** Build 22: the extra opened on its one free try, kept open until the child leaves it. */
let tastingRoute: string | null = null;

/**
 * Build 19: Premium-only screens show a warm preview of Premium instead of opening.
 * Build 22: each age-specific extra (I Spy at Mass, Picture Play, Stations, the teen extras) opens
 * once free, for a whole visit; after that it shows the panel (which says "Ask a grown-up" on child screens).
 */
export function RouteProGuard() {
  const pathname = usePathname();
  const { family, isPremium, markTasted } = useFamily();
  const { palette } = useTheme();
  const locked = !!family && family.onboarded && proRouteLocked(pathname, isPremium);
  const route = tasteRouteFor(pathname);
  if (tastingRoute && route !== tastingRoute) tastingRoute = null;
  const freeTry = locked && !!route && (tastingRoute === route || !(family?.tasted ?? []).includes(route));
  if (freeTry && route) tastingRoute = route;
  useEffect(() => {
    if (freeTry && route) markTasted(route);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [freeTry, route]);
  if (!family || !family.onboarded) return null;
  if (!locked || freeTry) return null;
  return (
    <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: palette.bg }}>
      <Screen back title="Premium">
        <PremiumPanel what="This" />
        <Button label="Go back" tone="secondary" onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
      </Screen>
    </View>
  );
}

/**
 * Keeps scheduled reminders in step with the parent's choices and Premium (Premium tips stop the
 * moment Premium starts). Never asks for permission; that happens only in Parents Space > Reminders.
 */
export function ReminderSync() {
  const { family, isPremium, storePremium } = useFamily();
  const prefs = family?.reminders;
  const key = JSON.stringify(prefs ?? null) + (isPremium ? '1' : '0') + (family?.subscription.status ?? '');
  useEffect(() => {
    if (!prefs) return;
    void syncReminders({ ...DEFAULT_REMINDERS, ...prefs }, isPremium).then(() => (family?.subscription ? keepTrialReminder({ plan: family.subscription.plan, status: storePremium ? family.subscription.status : 'free' }) : undefined));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return null;
}
