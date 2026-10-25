/** Proposed prices. Change them here; the paywall reads this file. */
export const SUBSCRIPTION = {
  currency: 'GBP',
  annual: {
    id: 'catholic_family_annual',
    price: 29.99,
    period: 'year' as const,
    label: '£29.99 per year',
  },
  monthly: {
    id: 'catholic_family_monthly',
    price: 4.99,
    period: 'month' as const,
    label: '£4.99 per month',
  },
  trialDays: 0,
};

export const GOALS = [
  { id: 'prayer', label: 'Pray together most days' },
  { id: 'mass', label: 'Understand Sunday Mass' },
  { id: 'saints', label: 'Come to know the saints' },
  { id: 'scripture', label: 'Read Scripture as a family' },
  { id: 'sacrament', label: 'Prepare for a sacrament' },
  { id: 'teens', label: 'Support older children' },
];

export const COUNTRIES = ['United Kingdom', 'Ireland', 'United States', 'Canada', 'Australia', 'Other'];

export const SESSION_LENGTHS = [5, 10, 15, 20];

export const PREVIEW_DATES = [
  { id: '2025-11-30', label: 'Year A · Advent I, 30 Nov 2025' },
  { id: '2026-10-25', label: 'Year A · 30th Sunday, 25 Oct 2026' },
  { id: '2026-11-29', label: 'Year B · Advent I, 29 Nov 2026' },
  { id: '2026-12-25', label: 'Year B · Christmas, 25 Dec 2026' },
  { id: '2027-02-10', label: 'Year B · Ash Wednesday, 10 Feb 2027' },
  { id: '2027-03-28', label: 'Year B · Easter, 28 Mar 2027' },
  { id: '2027-05-16', label: 'Year B · Pentecost, 16 May 2027' },
  { id: '2027-11-28', label: 'Year C · Advent I, 28 Nov 2027' },
  { id: '2028-04-16', label: 'Year C · Easter, 16 Apr 2028' },
];
