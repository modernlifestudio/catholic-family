import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ChildSwitcher } from '../../components/ChildSwitcher';
import { YearSwitcher } from '../../components/YearSwitcher';
import { AppText, Button, Card, Screen, SectionHeader } from '../../components/ui';
import { useParentGate } from '../../features/ParentGate';
import { useT } from '../../i18n/useT';
import { useFamily } from '../../state/FamilyContext';
import type { AgeBand } from '../../content/types';

type Row = { title: string; body?: string; href: string; parent?: boolean; testID?: string; bands?: AgeBand[] };

const PRAYER_ROWS: Row[] = [
  { title: 'Prayer book', body: 'Prayers for every need, with Listen', href: '/prayer-book' },
  { title: 'Saints and novenas', body: 'Novenas, litanies and the saints', href: '/devotions' },
  { title: 'Calendar and Holy Days', body: 'The Church year 2026–2032', href: '/holy-days' },
  { title: 'Our special dates', body: 'Baptism days, patron saints, people we remember', href: '/personal-dates' },
  { title: 'Our sanctuary', body: 'A quiet light for each day we pray', href: '/sanctuary' },
  { title: 'Whose turn?', body: 'Fair turns to lead family prayer', href: '/turn-taker' },
  { title: 'Getting ready for Confession', body: 'A gentle, private examination of conscience', href: '/examen', bands: ['8-11', '12-14', '15-18'] },
  { title: 'Quiet Room', body: 'Worry, vocation and hope', href: '/quiet-room', bands: ['12-14', '15-18'] },
  { title: 'Answered prayers', body: 'Family intentions and the Year of Grace', href: '/capsule' },
];

const EXPLORE_ROWS: Row[] = [
  { title: 'All resources', body: 'Printables, feasts, stories, guides', href: '/(tabs)/resources' },
  { title: 'Search', href: '/(tabs)/discover' },
  { title: 'Saved', href: '/favourites' },
  { title: 'Gifts of the day', href: '/gifts' },
];

const GROWN_UP_ROWS: Row[] = [
  { title: 'Family', body: 'Children and age groups', href: '/(tabs)/family', parent: true },
  { title: 'Parent tips', href: '/(tabs)/parent', parent: true },
  { title: 'Progress', href: '/progress', parent: true },
  { title: 'Routines', href: '/routines', parent: true },
  { title: 'Parental controls', href: '/parental-controls', parent: true, testID: 'more-parental' },
  { title: 'Invite a family', href: '/invite-family', parent: true },
  { title: 'Settings', href: '/settings', parent: true },
  { title: 'Subscription', href: '/subscription', parent: true },
  { title: 'Shop', href: '/shop', parent: true },
  { title: 'Sources', href: '/acknowledgements' },
];

export default function MoreScreen() {
  const { family, ageBand } = useFamily();
  const { requireParent } = useParentGate();
  const t = useT();
  if (!family) return null;
  const open = async (row: Row) => {
    if (row.parent && !(await requireParent())) return;
    router.push(row.href as never);
  };
  const list = (rows: Row[]) =>
    rows.filter((row) => !row.bands || row.bands.includes(ageBand)).map((row) =>
      row.body ? (
        <Card key={row.href} onPress={() => void open(row)}>
          <AppText variant="heading">{row.title}</AppText>
          <AppText variant="small">{row.body}</AppText>
        </Card>
      ) : (
        <Button key={row.href} testID={row.testID} label={row.title} tone="secondary" onPress={() => void open(row)} />
      ),
    );
  return (
    <Screen title={t('tab_more')} kicker={family.parentName}>
      <ChildSwitcher />
      <SectionHeader title="Prayer and the Church year" />
      {list(PRAYER_ROWS)}
      <SectionHeader title="Explore" />
      {list(EXPLORE_ROWS)}
      <SectionHeader title="For grown-ups" />
      {list(GROWN_UP_ROWS)}
      <AppText variant="small">{t('more_sunday_body')}</AppText>
      <YearSwitcher />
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
        <Button label={t('session_start') + ' · ' + minutes} tone="secondary" onPress={() => setLeft(minutes * 60)} />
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
