/** Store prices. Sterling and dollars are exact. Euros are the App Store price points chosen from £29.99 and £4.99. */
export const SUBSCRIPTION = {
  annual: {
    id: 'catholic_family_annual',
    price: 29.99,
    period: 'year' as const,
  },
  monthly: {
    id: 'catholic_family_monthly',
    price: 4.99,
    period: 'month' as const,
  },
  trialDays: 7,
};

export const CATALOG_PRICES = {
  annual: { gbp: '£29.99', usd: '$29.99', eur: '€35.99' },
  monthly: { gbp: '£4.99', usd: '$4.99', eur: '€5.99' },
  pack: { gbp: '£4.99', usd: '$6.99', eur: '€5.99' },
} as const;

export type PriceKind = keyof typeof CATALOG_PRICES;

/** Sterling and dollars, plus the euro when the household country is Ireland. */
export function priceLine(kind: PriceKind, country: string): string {
  const prices = CATALOG_PRICES[kind];
  const unit = kind === 'annual' ? 'per year' : kind === 'monthly' ? 'per month' : '';
  const suffix = unit ? ` ${unit}` : '';
  if (country === 'Ireland') return `${prices.eur}${suffix} · ${prices.gbp}${suffix} · ${prices.usd}${suffix}`;
  return `${prices.gbp}${suffix} · ${prices.usd}${suffix}`;
}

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
