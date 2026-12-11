/** Family Prayer Turn-Taker: fair, predictable rotation of who leads, reads and offers intentions. */
export const PRAYER_ROLES = ['Leads the prayer', 'Reads the Scripture', 'Offers the intentions', 'Chooses the closing prayer'] as const;

export function assignRoles(people: string[], offset: number, roles: readonly string[] = PRAYER_ROLES): { role: string; person: string }[] {
  if (people.length === 0) return [];
  const start = ((offset % people.length) + people.length) % people.length;
  return roles.map((role, i) => ({ role, person: people[(start + i) % people.length] }));
}

/** Everyone gets a turn to lead before anyone leads twice. */
export function leadersOver(people: string[], rounds: number): string[] {
  return Array.from({ length: rounds }, (_, r) => assignRoles(people, r)[0]?.person ?? '');
}
