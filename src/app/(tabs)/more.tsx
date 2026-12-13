import type { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { ChildSwitcher } from '../../components/ChildSwitcher';
import { AppText, Card, ListGroup, ListRow, Screen } from '../../components/ui';
import type { AgeBand } from '../../content/types';
import { useParentGate } from '../../features/ParentGate';
import { AGE_LABELS } from '../../logic/age';
import { activeChild } from '../../logic/family';
import { useFamily } from '../../state/FamilyContext';

type Row = { title: string; body?: string; href: string; parent?: boolean; testID?: string; bands?: AgeBand[]; icon: keyof typeof Ionicons.glyphMap };

const FAMILY_ROWS: Row[] = [
  { title: 'Our special dates', body: 'Baptism days, patron saints, people we remember', href: '/personal-dates', icon: 'calendar-outline' },
  { title: 'Answered prayers', body: 'Family intentions and the Year of Grace', href: '/capsule', icon: 'heart-outline' },
  { title: 'Whose turn?', body: 'Fair turns to lead family prayer', href: '/turn-taker', icon: 'repeat-outline' },
  { title: 'Gifts of the day', body: 'Small, hidden acts of love', href: '/gifts', icon: 'gift-outline' },
  { title: 'Our sanctuary', body: 'A quiet light for each day we pray', href: '/sanctuary', icon: 'flame-outline' },
  { title: 'Favourites', body: 'Saved, Bedtime, Sunday and Favourite Saints', href: '/favourites', icon: 'bookmark-outline' },
  { title: 'Getting ready for Confession', body: 'A gentle, private examination of conscience', href: '/examen', bands: ['8-11', '12-14', '15-18'], icon: 'leaf-outline' },
  { title: 'Quiet Room', body: 'Worry, vocation and hope', href: '/quiet-room', bands: ['12-14', '15-18'], icon: 'moon-outline' },
];

const EXPLORE_ROWS: Row[] = [
  { title: 'All resources', body: 'Printables, feasts, stories and seasons', href: '/resources', icon: 'albums-outline' },
  { title: 'Search everything', href: '/discover', icon: 'search-outline' },
  { title: 'Customs and Holy Days', body: 'Home traditions across the UK and Ireland', href: '/customs', icon: 'flag-outline' },
];

const GROWN_UP_ROWS: Row[] = [
  { title: 'Children and age groups', href: '/family', parent: true, icon: 'people-outline' },
  { title: 'Parent tips and guides', href: '/parent', parent: true, icon: 'chatbubbles-outline' },
  { title: 'Parent coach', body: '60 questions parents ask', href: '/parent-coach', parent: true, icon: 'help-buoy-outline' },
  { title: 'Sacrament preparation', body: 'Baptism, Reconciliation, Communion, Confirmation', href: '/sacrament-prep', parent: true, icon: 'water-outline' },
  { title: 'Progress and notes', href: '/progress', parent: true, icon: 'reader-outline' },
  { title: 'Prayer routines', href: '/routines', parent: true, icon: 'time-outline' },
  { title: 'Parental controls', href: '/parental-controls', parent: true, testID: 'more-parental', icon: 'lock-closed-outline' },
  { title: 'Invite a family', href: '/invite-family', parent: true, icon: 'share-outline' },
];

const APP_ROWS: Row[] = [
  { title: 'Settings', href: '/settings', parent: true, icon: 'settings-outline' },
  { title: 'Premium', body: 'Everything included, no extra purchases', href: '/subscription', parent: true, icon: 'star-outline' },
  { title: 'Sources and acknowledgements', href: '/acknowledgements', icon: 'library-outline' },
];

/** Family: a short, grouped hub. Prayer Book, Mass and Calendar live in their own tabs. */
export default function FamilyHubScreen() {
  const { family, ageBand } = useFamily();
  const { requireParent } = useParentGate();
  if (!family) return null;
  const child = activeChild(family);
  const open = async (row: Row) => {
    if (row.parent && !(await requireParent())) return;
    router.push(row.href as never);
  };
  const rows = (list: Row[]) =>
    list
      .filter((row) => !row.bands || row.bands.includes(ageBand))
      .map((row) => <ListRow key={row.href} testID={row.testID} icon={row.icon} title={row.title} body={row.body} onPress={() => void open(row)} />);
  return (
    <Screen title="More" kicker={family.parentName}>
      <Card>
        <AppText variant="label">Showing for</AppText>
        <AppText variant="heading">{child ? child.displayName + ' · ' + AGE_LABELS[child.ageBand] : 'Everyone · ' + AGE_LABELS[ageBand]}</AppText>
        <ChildSwitcher />
      </Card>
      <ListGroup title="Our family life">{rows(FAMILY_ROWS)}</ListGroup>
      <ListGroup title="Explore">{rows(EXPLORE_ROWS)}</ListGroup>
      <ListGroup title="For grown-ups">{rows(GROWN_UP_ROWS)}</ListGroup>
      <ListGroup title="App">{rows(APP_ROWS)}</ListGroup>
    </Screen>
  );
}
