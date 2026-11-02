/** Places Tom can change without hunting through screens. */
export const SUPPORT_EMAIL = 'hello@modernlife.studio';

export const DEVELOPER_WEBSITE = 'https://modernlife.studio';

export const PRIVACY_POLICY_URL = 'https://modernlife.studio/privacy-policy';
export const TERMS_OF_USE_URL = 'https://www.apple.com/legal/internet-services/itunes/dev/stdeula/';

export const SHARE_MESSAGE =
  'Catholic Family — a short daily plan for praying and learning at home. https://modernlife.studio';

/**
 * Store review falls back here until App Store Connect has a product page.
 * Replace with the apps.apple.com link after the app record exists.
 */
export const STORE_LISTING_URL = 'https://modernlife.studio';

export const SEASONAL_PACKS = [
  {
    id: 'pack_advent_2026',
    price: 4.99,
    title: 'Advent at home',
    blurb: 'The Advent programme, the household practices, and the printables for the weeks of waiting.',
  },
  {
    id: 'pack_lent',
    price: 4.99,
    title: 'Lent at home',
    blurb: 'The Lenten programme and the practices that go with the Sundays of Lent.',
  },
  {
    id: 'pack_easter',
    price: 4.99,
    title: 'Easter at home',
    blurb: 'The Easter season programme, from the Vigil through Pentecost.',
  },
] as const;

export type PackId = (typeof SEASONAL_PACKS)[number]['id'];

export const CHARITIES = [
  {
    name: 'CAFOD',
    url: 'https://cafod.org.uk/give',
    detail: 'Catholic Agency for Overseas Development, in England and Wales.',
  },
  {
    name: 'Catholic Charities USA',
    url: 'https://www.catholiccharitiesusa.org/',
    detail: 'The national office of Catholic Charities in the United States.',
  },
] as const;

export const MORE_FROM_US = [
  {
    title: 'Pocket prayer book',
    url: 'https://modernlife.studio',
    blurb: 'A printed companion for the prayers in this household.',
  },
  {
    title: 'Another app from Tom',
    url: 'https://modernlife.studio',
    blurb: 'More from the same maker, when you want it.',
  },
] as const;

export function mailtoSupport(subject = 'Catholic Family'): string {
  return `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(subject)}`;
}
