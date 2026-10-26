/** Places Tom can change without hunting through screens. */
export const SUPPORT_EMAIL = 'support@catholicfamily.app';

export const SHARE_MESSAGE =
  'Catholic Family — a short daily plan for praying and learning at home. https://catholicfamily.app';

export const STORE_LISTING_URL = 'https://apps.apple.com/app/catholic-family';

export const SEASONAL_PACKS = [
  {
    id: 'pack-advent',
    price: 4.99,
    title: 'Advent at home',
    blurb: 'The Advent programme, the household practices, and the printables for the weeks of waiting.',
  },
  {
    id: 'pack-lent',
    price: 4.99,
    title: 'Lent at home',
    blurb: 'The Lenten programme and the practices that go with the Sundays of Lent.',
  },
  {
    id: 'pack-easter',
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
    url: 'https://catholicfamily.app/prayer-book',
    blurb: 'A printed companion for the prayers in this household.',
  },
  {
    title: 'Another app from Tom',
    url: 'https://catholicfamily.app/apps',
    blurb: 'More from the same maker, when you want it.',
  },
] as const;

export function mailtoSupport(subject = 'Catholic Family'): string {
  return `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(subject)}`;
}
