/** Prices. The paywall reads this file. The same numeral is used in each currency shown. */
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

export function moneyParts(amount: number): { gbp: string; usd: string; eur: string } {
  const numeral = amount.toFixed(2);
  return { gbp: `£${numeral}`, usd: `$${numeral}`, eur: `€${numeral}` };
}

/** Always names sterling and dollars. Adds the euro when the household country is Ireland. */
export function priceLine(amount: number, country: string, period: 'year' | 'month'): string {
  const { gbp, usd, eur } = moneyParts(amount);
  const unit = period === 'year' ? 'per year' : 'per month';
  if (country === 'Ireland') return `${eur} ${unit} · ${gbp} ${unit} · ${usd} ${unit}`;
  return `${gbp} ${unit} · ${usd} ${unit}`;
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
