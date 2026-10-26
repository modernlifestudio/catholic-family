import type { AgeBand } from '../content/types';

const FEAST_NAMES: Record<string, string> = {
  'mary-mother-god': 'Mary, Mother of God',
  epiphany: 'The Epiphany of the Lord',
  presentation: 'The Presentation of the Lord',
  'ash-wednesday': 'Ash Wednesday',
  'annunciation-note': 'The Annunciation of the Lord',
  easter: 'Easter Sunday',
  'divine-mercy': 'Divine Mercy Sunday',
  'ascension-thu': 'The Ascension of the Lord',
  'ascension-sun': 'The Ascension of the Lord',
  pentecost: 'Pentecost',
  kateri: 'Saint Kateri Tekakwitha',
  therese: 'Saint Thérèse of Lisieux',
};

const SMALL_WORDS = new Set(['of', 'the', 'and', 'a', 'de']);

export function displayFeastName(feastId: string, saintName?: string | null): string {
  if (saintName && saintName.trim()) return saintName.trim();
  if (FEAST_NAMES[feastId]) return FEAST_NAMES[feastId];
  return feastId
    .split('-')
    .filter(Boolean)
    .map((word, index) => {
      if (index > 0 && SMALL_WORDS.has(word)) return word;
      return word.charAt(0).toUpperCase() + word.slice(1);
    })
    .join(' ');
}

export function presentFeastBody(body: string, title: string): string {
  return body.replace(/^#\s+Feast Day Activity:\s*.+$/m, `# ${title}`);
}

export function printableTitle(title: string): string {
  return title.replace(/^Printable:\s*/i, '').replace(/\s*\(Ages[^)]*\)\s*/gi, '').trim();
}

export type PrayerFilter = 'All' | 'Morning' | 'Evening' | 'Healing';

export function prayerMatchesFilter(
  prayer: { shelf: string; title: string; text: string },
  filter: PrayerFilter,
): boolean {
  if (filter === 'All') return true;
  const blob = `${prayer.shelf} ${prayer.title} ${prayer.text}`.toLowerCase();
  if (filter === 'Morning') {
    return prayer.shelf === 'Morning' || prayer.shelf === 'Mealtimes' || /\bmorning\b|grace before|grace after/.test(blob);
  }
  if (filter === 'Evening') {
    return prayer.shelf === 'Bedtime' || /\bevening\b|\bnight\b|bedtime|guardian angel|angel of god/.test(blob);
  }
  return prayer.shelf === 'Forgiveness' || /\bheal|\bsick\b|mercy|contrition|forgiv/.test(blob);
}

export type SheetKind = 'colouring' | 'worksheets';

export function sheetKind(ageGroup?: string | null): SheetKind {
  if (ageGroup === '2-4' || ageGroup === '5-7') return 'colouring';
  return 'worksheets';
}

const TOPIC_LABELS: Record<string, string> = {
  prayer: 'Prayer',
  liturgy: 'Sunday Mass',
  reconciliation: 'Reconciliation',
  seasons: 'The Church year',
  sacraments: 'Sacraments',
  Mary: 'Mary',
  saints: 'Saints',
  'family life': 'Home life',
  hope: 'Heaven',
  virtue: 'Virtue',
  Scripture: 'Scripture',
  vocations: 'Vocations',
  social: 'Love of neighbour',
  discipleship: 'Faith questions',
  sacramentals: 'Sacramentals',
  'how-to': 'Daily plan',
};

export function topicLabel(topic: string): string {
  if (TOPIC_LABELS[topic]) return TOPIC_LABELS[topic];
  return topic
    .split(/[-\s]+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

export const AGE_CARDS: { band: AgeBand; title: string; subtitle: string; tint: string }[] = [
  { band: '2-4', title: 'Ages 2–4', subtitle: 'Early faith · short and gentle', tint: '#F6C1D4' },
  { band: '5-7', title: 'Ages 5–7', subtitle: 'Stories · one clear lesson', tint: '#F8D7A8' },
  { band: '8-11', title: 'Ages 8–11', subtitle: 'Growing questions', tint: '#B7E0D8' },
  { band: '12-14', title: 'Ages 12–14', subtitle: 'Young teens · honest and kind', tint: '#C9D7F8' },
  { band: '15-18', title: 'Ages 15–18', subtitle: 'Older teens · vocation and conscience', tint: '#E7D4F5' },
];
