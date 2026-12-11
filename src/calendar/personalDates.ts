export type PersonalDateKind = 'baptism' | 'marriage' | 'confirmation' | 'patron' | 'remembrance' | 'custom';
export type PersonalDate = { id: string; kind: PersonalDateKind; title: string; month: number; day: number; year?: number | null; remind: boolean };

export const PERSONAL_DATE_KINDS: { kind: PersonalDateKind; label: string }[] = [
  { kind: 'baptism', label: 'Baptism day' },
  { kind: 'confirmation', label: 'Confirmation' },
  { kind: 'marriage', label: 'Wedding anniversary' },
  { kind: 'patron', label: 'Patron saint' },
  { kind: 'remembrance', label: 'Remembering someone' },
  { kind: 'custom', label: 'Other' },
];

export function validDate(month: number, day: number): boolean {
  if (!Number.isInteger(month) || !Number.isInteger(day) || month < 1 || month > 12 || day < 1) return false;
  return day <= [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][month - 1];
}

/** Next date on or after today; 29 February falls on 28 February in other years. */
export function nextOccurrence(item: PersonalDate, today: string): string {
  const year = Number(today.slice(0, 4));
  for (const y of [year, year + 1]) {
    const leap = (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
    const day = item.month === 2 && item.day === 29 && !leap ? 28 : item.day;
    const date = y + '-' + String(item.month).padStart(2, '0') + '-' + String(day).padStart(2, '0');
    if (date >= today) return date;
  }
  return today;
}

export function upcoming(items: PersonalDate[], today: string, limit = 5): { item: PersonalDate; date: string }[] {
  return items
    .map((item) => ({ item, date: nextOccurrence(item, today) }))
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, limit);
}

/** Years since, e.g. a baptism anniversary; null when no year was given. */
export function yearsSince(item: PersonalDate, on: string): number | null {
  if (!item.year) return null;
  return Number(on.slice(0, 4)) - item.year;
}
