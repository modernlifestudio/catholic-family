import { router, useGlobalSearchParams, usePathname } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { View } from 'react-native';
import { useParentGate } from '../features/ParentGate';
import { decideScope, ITEM_ROUTES, routeSegments, ruleFor, type ItemRoute } from '../logic/ageScope';
import { scopeItemFor } from '../logic/ageScopeCatalog';
import { useFamily } from '../state/FamilyContext';
import { useTheme } from '../theme/ThemeContext';
import { Button, EmptyState, Screen } from './ui';

/**
 * Root-level age lock: every route is checked against the active child's band.
 * Out-of-band screens are covered and offer a Parent Gate override for this session.
 */
export function RouteAgeGuard() {
  const pathname = usePathname();
  const params = useGlobalSearchParams<{ id?: string }>();
  const { family, ageBand } = useFamily();
  const { requireParent, isOpen } = useParentGate();
  const { palette } = useTheme();
  const [overridden, setOverridden] = useState<string | null>(null);
  if (!family || !family.onboarded) return null;
  const [first, second] = routeSegments(pathname);
  const key = pathname + '|' + ageBand;
  if (overridden === key) return null;
  const rule = ruleFor(pathname);
  const itemRoute = (ITEM_ROUTES as readonly string[]).includes(first ?? '') ? (first as ItemRoute) : null;
  const id = typeof params.id === 'string' ? params.id : second;
  const item = itemRoute && id ? scopeItemFor(itemRoute, id) : null;
  const decision = decideScope({ rule, item, band: ageBand, access: family.contentAccess ?? 'age-matched', parentOpen: isOpen() });
  if (decision === 'allow') return null;
  const unlock = async () => {
    if (await requireParent()) setOverridden(key);
  };
  return (
    <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: palette.bg }}>
      <Screen back title={decision === 'parent-only' ? 'For parents' : 'Not for this age'}>
        <EmptyState
          title={decision === 'parent-only' ? 'This is a parent tool' : 'This is for another age group'}
          body={
            decision === 'parent-only'
              ? 'A parent can open it after the Parent Gate.'
              : 'This screen is set for a different age group. A parent can open it for now, or change the age group in Family.'
          }
          actionLabel="Ask a grown-up"
          onAction={() => void unlock()}
        />
        <Button label="Go back" tone="secondary" onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
      </Screen>
    </View>
  );
}

/** Wraps a whole screen so it only renders after the Parent Gate (used by the Family tab). */
export function ParentOnlyScreen({ title, children }: { title: string; children: ReactNode }) {
  const { requireParent, isOpen } = useParentGate();
  const [open, setOpen] = useState(isOpen());
  if (open) return <>{children}</>;
  return (
    <Screen back title={title}>
      <EmptyState
        title="For parents"
        body="Adding children, renaming them and changing age groups need the Parent Gate."
        actionLabel="Open with the Parent Gate"
        onAction={() => void requireParent().then((ok) => ok && setOpen(true))}
      />
    </Screen>
  );
}
