import type { AgeBand } from '../content/types';
import type { FamilyData } from './family';

/** Build 20: friendly colours and faces for the Who's Playing? cards, stable per child. */
export const KID_FACES = ['🦁', '🐑', '🕊️', '🐟', '🌟', '🌻', '🐻', '🦋'] as const;
export const KID_COLOURS = ['#F6C453', '#8FD3C1', '#F4A6A0', '#9DB8F2', '#C7A6F2', '#F2B880', '#A8D88A', '#F29CC0'] as const;

export function kidLook(index: number): { face: string; colour: string } {
  return { face: KID_FACES[index % KID_FACES.length], colour: KID_COLOURS[index % KID_COLOURS.length] };
}

/** Kids Space opens the Who's Playing? layer only on a device with more than one child. */
export function needsKidPicker(family: FamilyData | null): boolean {
  return !!family && family.children.length > 1;
}

export const PICKER_TITLE = 'Who’s playing?';

export function kidSpaceTitle(name: string | null, band: AgeBand): string {
  return name ? name + '’s space' : 'Ages ' + band.replace('-', '–');
}

/* ---------------- Build 21: everything a child could reach before, in one place ---------------- */

export type KidTileSpec = {
  id: string;
  icon: string;
  title: string;
  line: string;
  /** Route to open. ':saint' and ':story' are filled in with today's saint and story. */
  href: string;
  bands: AgeBand[];
  /** Main big tiles first; the rest sit under "More for [name]". */
  main: boolean;
  /** Only in Advent or Lent. */
  seasonal?: boolean;
};

const ALL: AgeBand[] = ['2-4', '5-7', '8-11', '12-14', '15-18'];
const LITTLE: AgeBand[] = ['2-4', '5-7'];
const COLOUR: AgeBand[] = ['2-4', '5-7', '8-11'];
const FIVE_UP: AgeBand[] = ['5-7', '8-11', '12-14', '15-18'];
const EIGHT_UP: AgeBand[] = ['8-11', '12-14', '15-18'];
const TEENS: AgeBand[] = ['12-14', '15-18'];

export function massLine(band: AgeBand): string {
  if (band === '2-4' || band === '5-7') return 'Big pictures: what is happening now';
  if (band === '8-11') return 'Follow each part of the Mass in order';
  return 'Every part, with this Sunday’s readings';
}

export const KID_TILES: KidTileSpec[] = [
  { id: 'stories', icon: 'book-open-page-variant', title: 'Bible Stories', line: 'Stories for your age', href: '/library/stories', bands: ALL, main: true },
  { id: 'games', icon: 'puzzle', title: 'Play Games', line: 'Matching, stories and quizzes', href: '/(tabs)/games', bands: ALL, main: true },
  { id: 'colouring', icon: 'palette', title: 'Colouring', line: 'Quiet Pages, also at Mass', href: '/quiet-pages', bands: COLOUR, main: true },
  { id: 'mass', icon: 'church', title: 'Follow the Mass', line: '', href: '/mass-follow', bands: ALL, main: true },
  { id: 'prayers', icon: 'hands-pray', title: 'Kids Prayers', line: 'Say them together', href: '/kids-prayers', bands: ALL, main: true },
  { id: 'saints', icon: 'account-heart', title: 'Saints', line: 'God’s friends', href: '/saints', bands: ALL, main: true },
  { id: 'saint-of-day', icon: 'star-circle', title: 'Saint of the Day', line: 'Meet today’s saint', href: ':saint', bands: ALL, main: true },
  { id: 'todays-story', icon: 'book-heart', title: 'Today’s Story', line: 'The Bible story for today', href: ':story', bands: ALL, main: true },
  { id: 'advent-lent', icon: 'candle', title: 'Advent and Lent', line: 'Today’s card for the season', href: '/advent-lent', bands: ALL, main: false, seasonal: true },
  { id: 'i-spy', icon: 'eye', title: 'I Spy at Mass', line: 'A silent picture checklist', href: '/i-spy-mass', bands: LITTLE, main: false },
  { id: 'picture-play', icon: 'image-multiple', title: 'Picture Play', line: 'Big pictures, few words', href: '/picture-play', bands: LITTLE, main: false },
  { id: 'rosary', icon: 'circle-multiple-outline', title: 'The Rosary', line: 'One decade at a time', href: '/rosary', bands: FIVE_UP, main: false },
  { id: 'church-year', icon: 'calendar-month', title: 'Church Year', line: 'Seasons, feasts and today', href: '/calendar', bands: FIVE_UP, main: false },
  { id: 'sanctuary', icon: 'candle', title: 'Light a Candle', line: 'A quiet light for each day we pray', href: '/sanctuary', bands: ALL, main: false },
  { id: 'gifts', icon: 'gift', title: 'Gifts of the Day', line: 'Small, hidden acts of love', href: '/gifts', bands: ALL, main: false },
  { id: 'stations', icon: 'cross', title: 'Stations of the Cross', line: 'Walk with Jesus, station by station', href: '/stations', bands: EIGHT_UP, main: false },
  { id: 'examen', icon: 'leaf', title: 'Ready for Confession', line: 'A gentle look back at the day', href: '/examen', bands: EIGHT_UP, main: false },
  { id: 'reflection', icon: 'cards', title: 'Reflection Cards', line: 'One question to talk about', href: '/game/reflection', bands: TEENS, main: false },
  { id: 'big-questions', icon: 'head-question', title: 'Big Questions', line: 'Faith, science, suffering and more', href: '/big-questions', bands: TEENS, main: false },
  { id: 'sparring', icon: 'message-reply-text', title: 'Faith Sparring', line: 'A friend asks a tough question', href: '/sparring', bands: TEENS, main: false },
  { id: 'compass', icon: 'compass', title: 'What Would a Saint Do?', line: 'Real-life choices, 90 seconds each', href: '/compass', bands: TEENS, main: false },
  { id: 'lectio', icon: 'book-cross', title: 'Lectio Divina', line: 'Read, reflect, pray and rest', href: '/lectio', bands: TEENS, main: false },
  { id: 'quiet-room', icon: 'weather-night', title: 'Quiet Room', line: 'Worry, vocation and hope', href: '/quiet-room', bands: TEENS, main: false },
];

/** The tiles a child's space shows for an age group. Strictly age-filtered; seasonal tiles only in season. */
export function kidSpaceTiles(band: AgeBand, inSeason: boolean): { main: KidTileSpec[]; more: KidTileSpec[] } {
  const fits = KID_TILES.filter((tile) => tile.bands.includes(band) && (!tile.seasonal || inSeason)).map((tile) =>
    tile.id === 'mass' ? { ...tile, line: massLine(band) } : tile,
  );
  return { main: fits.filter((tile) => tile.main), more: fits.filter((tile) => !tile.main) };
}
