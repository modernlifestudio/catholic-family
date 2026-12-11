import { feastActivities, printables, seasons } from '../content/catalog';
import { ADVENT_CARDS, LENT_CARDS } from './content';
import { ZERO_PREP_FREE_DAYS } from './logic';

export type PackDetail = {
  id: string;
  title: string;
  ages: string;
  description: string;
  contents: { label: string; count: number }[];
  samples: string[];
  outcomes: string[];
  afterPurchase: string;
};

const byAge = (word: RegExp) => seasons.filter((season) => season.ageGroup && word.test(season.id));
const general = (word: RegExp) => seasons.filter((season) => !season.ageGroup && word.test(season.id));
const feasts = (word: RegExp) => feastActivities.filter((feast) => word.test(feast.feastId + ' ' + (feast.title ?? '')));

export function packDetail(id: string): PackDetail | null {
  if (id === 'pack_advent_2026') {
    const age = byAge(/advent/);
    return {
      id, title: 'Advent at home', ages: 'Ages 2–18, every child in the household',
      description: 'Everything for the four weeks before Christmas, written for each age band.',
      contents: [
        { label: 'Age-by-age Advent programmes (2–4, 5–7, 8–11, 12–14, 15–18)', count: age.length },
        { label: 'Zero-prep dinner-table cards, one for each day of Advent', count: ADVENT_CARDS.length - ZERO_PREP_FREE_DAYS },
        { label: 'Advent and Christmas feast-day activities', count: feasts(/advent|nicholas|immaculate|guadalupe|lucy|christmas|nativity/i).length },
      ],
      samples: ['Free: the general Advent programme and the first 7 dinner-table cards.', ...age.slice(0, 2).map((season) => season.title)],
      outcomes: ['A calm daily Advent rhythm in under 5 minutes', 'Children who understand why we wait and prepare', 'Scripture from Isaiah and the Gospels, cited for each day'],
      afterPurchase: 'Unlocks the five age-banded Advent programmes and the remaining Advent dinner-table cards on every child profile in this household. It is a one-time purchase and does not renew.',
    };
  }
  if (id === 'pack_lent') {
    const age = byAge(/lent/);
    return {
      id, title: 'Lent at home', ages: 'Ages 2–18, every child in the household',
      description: 'Prayer, fasting and almsgiving made doable for families, from Ash Wednesday to Holy Saturday.',
      contents: [
        { label: 'Age-by-age Lent and Triduum programmes', count: age.length },
        { label: 'Zero-prep dinner-table cards for each day of Lent and Holy Week', count: LENT_CARDS.length - ZERO_PREP_FREE_DAYS },
      ],
      samples: ['Free: the general Lent programme and the first 7 dinner-table cards.', ...age.slice(0, 2).map((season) => season.title)],
      outcomes: ['A simple Lenten practice for each day', 'Holy Week explained day by day', 'Habits of prayer, fasting and giving that suit each age'],
      afterPurchase: 'Unlocks the five age-banded Lent programmes and the remaining Lent dinner-table cards for this household. One-time purchase.',
    };
  }
  if (id === 'pack_easter') {
    const age = byAge(/easter/);
    const gen = general(/easter/);
    return {
      id, title: 'Easter at home', ages: 'Ages 2–18, every child in the household',
      description: 'The fifty days of Easter, from the Vigil to Pentecost, so the celebration lasts longer than Lent.',
      contents: [
        { label: 'Easter season programmes for Sunday cycles A, B and C', count: gen.length },
        { label: 'Age-by-age Easter programmes', count: age.length },
      ],
      samples: age.slice(0, 2).map((season) => season.title),
      outcomes: ['Celebrate all fifty days of Easter', 'The Resurrection, Ascension and Pentecost explained for each age'],
      afterPurchase: 'Unlocks every Easter season programme for this household. One-time purchase.',
    };
  }
  return null;
}

export const PRINTABLE_TOTAL = printables.length;
