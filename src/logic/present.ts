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
  const titled = body.replace(/^#\s+Feast Day Activity:\s*.+$/m, `# ${title}`);
  return titled.replace(/^#\s+.+\n+/, '');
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

/** Search text for a prayer row. Title and shelf first, then the words of the prayer. */
export function prayerMatchesQuery(prayer: { shelf: string; title: string; text: string }, query: string): boolean {
  const needle = query.trim().toLowerCase().replace(/\s+/g, ' ');
  if (!needle) return true;
  return (prayer.title + ' ' + prayer.shelf + ' ' + prayer.text).toLowerCase().replace(/\s+/g, ' ').includes(needle);
}

/**
 * Prayer list for the Prayers tab (BUG_CF_005, BUG_CF_006).
 * Search and category apply together to every row, including the daily prompt cards.
 */
export function prayerResults<P extends { shelf: string; title: string; text: string }, Q extends { title: string; intention: string; prayerText: string; traditionalPrayer?: string | null }>(input: {
  prayers: P[];
  prompts: Q[];
  filter: PrayerFilter;
  query: string;
  titleOf?: (traditionalPrayer: string | null | undefined) => string;
}): { prayers: P[]; prompts: Q[]; searching: boolean; empty: boolean } {
  const { filter, query } = input;
  const searching = query.trim().length > 0;
  const list = input.prayers.filter((prayer) => prayerMatchesFilter(prayer, filter)).filter((prayer) => prayerMatchesQuery(prayer, query));
  const promptCards =
    filter === 'All'
      ? []
      : input.prompts
          .filter((prompt) =>
            prayerMatchesFilter({ shelf: '', title: prompt.title, text: prompt.intention + ' ' + prompt.prayerText }, filter),
          )
          .filter((prompt) =>
            prayerMatchesQuery(
              {
                shelf: input.titleOf ? input.titleOf(prompt.traditionalPrayer) : '',
                title: prompt.title,
                text: prompt.intention + ' ' + prompt.prayerText,
              },
              query,
            ),
          )
          .filter((prompt, index, all) => all.findIndex((item) => item.traditionalPrayer === prompt.traditionalPrayer) === index)
          .slice(0, 6);
  return { prayers: list, prompts: promptCards, searching, empty: list.length === 0 && promptCards.length === 0 };
}

export type SheetKind = 'colouring' | 'trace' | 'puzzle' | 'exam' | 'journal';

export function sheetKind(ageGroup?: string | null): SheetKind {
  if (ageGroup === '2-4') return 'colouring';
  if (ageGroup === '5-7') return 'trace';
  if (ageGroup === '8-11') return 'puzzle';
  if (ageGroup === '12-14') return 'exam';
  return 'journal';
}

export function parentStance(age: AgeBand): string {
  if (age === '2-4') return 'Three minutes on the floor. One object they can touch. Stop while they are willing. Do not ask them to explain a doctrine.';
  if (age === '5-7') return 'One job for the child: choose, repeat, or draw. You hold the teaching and ask a single question.';
  if (age === '8-11') return 'Five minutes with a clear finish. Read the citation from a Bible. Connect one line to Sunday Mass.';
  if (age === '12-14') return 'A conversation, not a grade. One private act they will not announce to siblings.';
  return 'Give them the citation and the Catechism numbers. Leave room for a real objection. Help them find a priest when they ask.';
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
