import type { FamilyData, PlanTask } from './family';
import { taskKey } from './family';

/** The date an action is recorded against: the preview date when a parent set one, otherwise today. */
export function recordDate(previewDate: string | null | undefined, today: string): string {
  return previewDate || today;
}

/** Marks a day task without ever un-marking it (the "We did this" buttons are not toggles). */
export function addTaskOnce(family: FamilyData, childId: string, date: string, task: PlanTask): FamilyData {
  const key = taskKey(childId, date);
  const current = family.tasks[key] ?? [];
  if (current.includes(task)) return family;
  return { ...family, tasks: { ...family.tasks, [key]: [...current, task] } };
}

/** Prayer journal entries, kept on this device and mirrored to the family's own iCloud. */
export type JournalEntry = { id: string; childId: string; date: string; prompt: string; text: string; updatedAt: string };

export function addJournalEntry(list: JournalEntry[], entry: Omit<JournalEntry, 'updatedAt'>, now: string): JournalEntry[] {
  const text = entry.text.trim();
  if (!text) return list;
  return [{ ...entry, text, updatedAt: now }, ...list];
}

export function editJournalEntry(list: JournalEntry[], id: string, text: string, now: string): JournalEntry[] {
  const clean = text.trim();
  if (!clean) return list;
  return list.map((item) => (item.id === id ? { ...item, text: clean, updatedAt: now } : item));
}

export function deleteJournalEntry(list: JournalEntry[], id: string): JournalEntry[] {
  return list.filter((item) => item.id !== id);
}

export function journalFor(list: JournalEntry[], childId: string): JournalEntry[] {
  return list.filter((item) => item.childId === childId);
}

/** Which bundled calendar the household follows, from the country chosen in onboarding. */
export type CalendarRegion = 'england' | 'scotland' | 'ireland' | 'us' | 'canada' | 'australia' | 'general';

export function calendarRegionFor(country: string | null | undefined): CalendarRegion {
  const c = (country ?? '').toLowerCase();
  if (c.includes('united kingdom') || c === 'uk' || c.includes('england') || c.includes('wales')) return 'england';
  if (c.includes('scotland')) return 'scotland';
  if (c.includes('ireland')) return 'ireland';
  if (c.includes('united states') || c === 'us' || c === 'usa') return 'us';
  if (c.includes('canada')) return 'canada';
  if (c.includes('australia')) return 'australia';
  return 'general';
}

export function calendarNote(country: string | null | undefined): string {
  const region = calendarRegionFor(country);
  if (region === 'england') return 'Dates follow the calendar of England and Wales. Your parish newsletter has the final word on local feasts.';
  if (region === 'scotland') return 'Dates follow the calendar of Scotland. Your parish newsletter has the final word on local feasts.';
  if (region === 'ireland') return 'Dates follow the calendar of Ireland. Your parish newsletter has the final word on local feasts.';
  if (region === 'us') return 'Dates follow the calendar of the United States. In some dioceses the Ascension is kept on Thursday.';
  if (region === 'canada') return 'Dates follow the calendar of Canada. Your parish newsletter has the final word on local feasts.';
  if (region === 'australia') return 'Dates follow the calendar of Australia. Your parish newsletter has the final word on local feasts.';
  return 'Dates follow the General Roman Calendar. Your parish newsletter has the final word on local feasts.';
}

/** Young bands get larger type and bigger touch targets. */
export function isYoungBand(band: string | null | undefined): boolean {
  return band === '2-4' || band === '5-7';
}

/** Story order for ages 2-7: tap the stories in order; returns the updated picked list. */
export function tapToPlace(picked: string[], id: string): string[] {
  return picked.includes(id) ? picked.filter((item) => item !== id) : [...picked, id];
}

export function placedInOrder(picked: string[], correct: string[]): boolean {
  return picked.length === correct.length && picked.every((id, index) => id === correct[index]);
}
