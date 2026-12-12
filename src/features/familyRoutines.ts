/** Family prayer routines: short sequences that play one step at a time. Prayers come from the library. */
export type RoutineStep = { title: string; prayerId?: string; text?: string };
export type FamilyRoutine = { id: 'morning' | 'mealtime' | 'bedtime'; title: string; when: string; steps: RoutineStep[] };

export const FAMILY_ROUTINES: FamilyRoutine[] = [
  {
    id: 'morning',
    title: 'Morning prayer',
    when: 'Two minutes before the day begins',
    steps: [
      { title: 'Begin together', prayerId: 'sign-of-cross' },
      { title: 'Give the day to God', prayerId: 'morning-offering' },
      { title: 'One thing today', text: 'Each person says one thing they will do today, and asks Jesus to help them do it with love.' },
      { title: 'Ask our guardian angels', prayerId: 'guardian-angel' },
      { title: 'Praise God', prayerId: 'glory-be' },
    ],
  },
  {
    id: 'mealtime',
    title: 'Mealtime prayer',
    when: 'Before and after we eat',
    steps: [
      { title: 'Begin together', prayerId: 'sign-of-cross' },
      { title: 'Grace before meals', prayerId: 'grace-before-meals' },
      { title: 'Who are we thankful for?', text: 'Name someone who helped bring this food to our table, and someone who is hungry today. We pray for them.' },
      { title: 'Grace after meals', prayerId: 'grace-after-meals' },
    ],
  },
  {
    id: 'bedtime',
    title: 'Bedtime prayer',
    when: 'A calm end to the day',
    steps: [
      { title: 'Begin together', prayerId: 'sign-of-cross' },
      { title: 'Thank you', text: 'What was the best part of today? Say thank you to God for it.' },
      { title: 'Sorry', text: 'Was there a moment we were unkind? Tell God quietly in your heart.' },
      { title: 'Saying sorry to God', prayerId: 'act-of-contrition-simple' },
      { title: 'Please', text: 'Who would we like God to look after tonight?' },
      { title: 'Ask Mary to pray for us', prayerId: 'hail-mary' },
      { title: 'Our guardian angels', prayerId: 'guardian-angel' },
      { title: 'A blessing', text: 'Parents can trace a small cross on each child’s forehead: God bless you and keep you tonight.' },
    ],
  },
];

export function routineById(id: string): FamilyRoutine | null {
  return FAMILY_ROUTINES.find((r) => r.id === id) ?? null;
}
