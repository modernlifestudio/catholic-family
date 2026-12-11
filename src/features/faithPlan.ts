import type { AgeBand } from '../content/types';
import { getBibleStory, getDiscussion } from '../content/catalog';
import type { ChildProfile } from '../logic/family';
import type { DayPlan } from '../logic/plan';

export type PlanLength = 'short' | 'long';
export type FaithStep = { kind: 'prayer' | 'story' | 'learn' | 'talk' | 'live' | 'printable'; label: string; title: string; body: string; minutes: number; lenses: { who: string; text: string }[] };
export type FaithPlan = { date: string; length: PlanLength; seasonName: string | null; dayNote: string | null; steps: FaithStep[]; storyId: string | null; printableId: string | null };

const ORDER: AgeBand[] = ['2-4', '5-7', '8-11', '12-14', '15-18'];

export function weekdayNote(date: string): string | null {
  const day = new Date(date + 'T12:00:00Z').getUTCDay();
  if (day === 0) return 'Sunday, the Lord’s Day: go to Mass together, then talk about the Gospel on the way home.';
  if (day === 5) return 'Friday remembers the Cross. Add one small sacrifice as a family.';
  if (day === 6) return 'Saturday is traditionally kept in honour of Mary. Add a Hail Mary at bedtime.';
  return null;
}

/**
 * One plan for the whole household. The shared steps come from the youngest child’s day so
 * everyone can join, and the talk step gives each age band its own question.
 */
export function buildFaithPlan(date: string, children: ChildProfile[], days: { band: AgeBand; day: DayPlan }[], length: PlanLength): FaithPlan {
  const sorted = [...days].sort((a, b) => ORDER.indexOf(a.band) - ORDER.indexOf(b.band));
  const base = sorted[0]?.day ?? null;
  const steps: FaithStep[] = [];
  const shortMode = length === 'short';
  if (base?.prompt) steps.push({ kind: 'prayer', label: 'Pray', title: base.prompt.title, body: base.prompt.prayerText, minutes: shortMode ? 1 : 2, lenses: [] });
  const story = base?.bibleStoryId ? getBibleStory(base.bibleStoryId) : null;
  if (!shortMode && story) steps.push({ kind: 'story', label: 'Scripture', title: story.title, body: story.scriptureRefs.join(' · '), minutes: 4, lenses: [] });
  if (!shortMode && base?.virtue) steps.push({ kind: 'learn', label: 'Learn', title: base.virtue.title, body: base.virtue.definition, minutes: 3, lenses: [] });
  const lenses = sorted
    .map(({ band, day }) => {
      const who = children.filter((c) => c.ageBand === band).map((c) => c.displayName).join(' & ') || band;
      const discussion = day.discussion ?? (day.discussion === null ? null : null);
      const text = discussion ? discussion.title.replace(/^Discussion( Guide)?:\s*/i, '') : day.prompt?.intention ?? '';
      return { who, text };
    })
    .filter((lens) => lens.text);
  if (lenses.length) steps.push({ kind: 'talk', label: 'Talk', title: 'A question for each age', body: '', minutes: shortMode ? 2 : 3, lenses });
  if (base?.action) steps.push({ kind: 'live', label: 'Live it', title: 'Today’s practical step', body: base.action, minutes: shortMode ? 2 : 2, lenses: [] });
  if (!shortMode && base?.printableId) steps.push({ kind: 'printable', label: 'Optional', title: 'Printable activity', body: 'Open today’s sheet if you have time to print.', minutes: 0, lenses: [] });
  return {
    date,
    length,
    seasonName: base?.season ? base.season.season : null,
    dayNote: weekdayNote(date),
    steps,
    storyId: story?.id ?? null,
    printableId: base?.printableId ?? null,
  };
}

export { getDiscussion };
