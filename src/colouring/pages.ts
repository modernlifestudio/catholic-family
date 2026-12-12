import type { AgeBand } from '../content/types';
import { PAGES_WAVE3 } from './pages2';
import { PAGES_SAINTS, SAINT_PAGE_IDS } from './pages3';
import { enrichPage } from './enrich';
import { BIG_PAGE_IDS, PAGES_BIG, PAGES_WAVE4 } from './pages4';
import { BACKGROUND, circle, cross, ellipse, poly, rect, ring, rrect, star } from './shapes';

/** A colouring region: one tap fills it. Regions are drawn in order, so later ones sit on top. */
export type Region = { id: string; label: string; d: string; evenOdd?: boolean };
/** A quiet colouring page. Add new pages to PAGES; ids must stay stable because progress is saved by id. */
export type ColouringPage = { id: string; title: string; theme: 'mass' | 'sacraments' | 'seasons' | 'saints' | 'creation'; ages?: AgeBand[]; regions: Region[]; lines?: string[]; /** Big shapes for ages 2-4: few large regions, drawn with bold outlines. */ big?: boolean };

const bg = (label = 'Background'): Region => ({ id: 'background', label, d: BACKGROUND });

const PAGES_WAVE2: ColouringPage[] = [
  {
    id: 'chalice-host',
    title: 'Chalice and Host',
    theme: 'mass',
    regions: [
      bg(),
      { id: 'rays', label: 'Light rays', d: poly([[100, 20], [70, 70], [130, 70]]) + ' ' + poly([[40, 40], [78, 74], [62, 86]]) + ' ' + poly([[160, 40], [122, 74], [138, 86]]) },
      { id: 'host', label: 'Host', d: circle(100, 62, 24) },
      { id: 'bowl', label: 'Cup', d: 'M58 92 H142 Q140 140 100 146 Q60 140 58 92 Z' },
      { id: 'knot', label: 'Knot', d: ellipse(100, 152, 12, 7) },
      { id: 'stem', label: 'Stem', d: rect(94, 158, 12, 18) },
      { id: 'base', label: 'Base', d: ellipse(100, 182, 38, 10) },
    ],
    lines: [cross(100, 48, 28, 18, 4)],
  },
  {
    id: 'stained-glass-cross',
    title: 'Stained Glass Cross',
    theme: 'mass',
    regions: [
      bg('Wall'),
      { id: 'frame', label: 'Window frame', d: 'M40 190 V80 Q40 18 100 14 Q160 18 160 80 V190 Z' },
      { id: 'pane-tl', label: 'Top left glass', d: 'M48 84 Q48 26 94 22 V84 Z' },
      { id: 'pane-tr', label: 'Top right glass', d: 'M106 22 Q152 26 152 84 H106 Z' },
      { id: 'pane-bl', label: 'Bottom left glass', d: rect(48, 96, 46, 88) },
      { id: 'pane-br', label: 'Bottom right glass', d: rect(106, 96, 46, 88) },
      { id: 'cross', label: 'Cross', d: cross(100, 30, 150, 96, 14) },
      { id: 'rose', label: 'Centre circle', d: circle(100, 90, 12) },
    ],
  },
  {
    id: 'sanctuary-lamp',
    title: 'Sanctuary Lamp',
    theme: 'mass',
    regions: [
      bg(),
      { id: 'canopy', label: 'Top', d: poly([[80, 20], [120, 20], [112, 34], [88, 34]]) },
      { id: 'body', label: 'Lamp', d: 'M70 96 H130 L120 150 Q100 162 80 150 Z' },
      { id: 'glass', label: 'Red glass', d: ellipse(100, 92, 26, 30) },
      { id: 'flame', label: 'Flame', d: 'M100 66 Q110 82 100 96 Q90 82 100 66 Z' },
      { id: 'drop', label: 'Bottom', d: poly([[92, 156], [108, 156], [100, 176]]) },
      { id: 'tabernacle', label: 'Tabernacle', d: rrect(60, 178, 80, 22, 4) },
    ],
    lines: ['M86 34 L76 66 M114 34 L124 66 M100 34 V62'],
  },
  {
    id: 'rosary',
    title: 'Rosary',
    theme: 'sacraments',
    regions: [
      bg(),
      ...Array.from({ length: 10 }, (_, i): Region => {
        const a = ((i / 10) * 360 - 90) * (Math.PI / 180);
        return { id: 'bead-' + (i + 1), label: 'Bead ' + (i + 1), d: circle(100 + 56 * Math.cos(a), 78 + 46 * Math.sin(a), 8) };
      }),
      { id: 'medal', label: 'Medal', d: ellipse(100, 132, 10, 13) },
      { id: 'our-father-bead', label: 'Big bead', d: circle(100, 156, 9) },
      { id: 'crucifix', label: 'Crucifix', d: cross(100, 168, 30, 22, 6) },
    ],
  },
  {
    id: 'baptismal-font',
    title: 'Baptismal Font',
    theme: 'sacraments',
    regions: [
      bg(),
      { id: 'shell', label: 'Shell', d: 'M70 60 Q100 10 130 60 Q100 70 70 60 Z' },
      { id: 'drop-1', label: 'Water drop', d: 'M88 70 Q93 80 88 86 Q83 80 88 70 Z' },
      { id: 'drop-2', label: 'Water drop', d: 'M112 70 Q117 80 112 86 Q107 80 112 70 Z' },
      { id: 'bowl', label: 'Bowl', d: 'M40 100 H160 Q156 140 100 146 Q44 140 40 100 Z' },
      { id: 'water', label: 'Water', d: ellipse(100, 100, 60, 10) },
      { id: 'pillar', label: 'Pillar', d: rect(84, 146, 32, 34) },
      { id: 'base', label: 'Base', d: rrect(56, 180, 88, 14, 4) },
    ],
  },
  {
    id: 'nativity',
    title: 'Nativity',
    theme: 'seasons',
    regions: [
      bg('Night sky'),
      { id: 'star', label: 'Star', d: star(100, 26, 16, 7) },
      { id: 'roof', label: 'Roof', d: poly([[30, 90], [100, 46], [170, 90]]) },
      { id: 'stable', label: 'Stable', d: rect(42, 90, 116, 96) },
      { id: 'mary', label: 'Mary', d: poly([[60, 182], [76, 116], [92, 182]]) },
      { id: 'mary-head', label: 'Mary’s face', d: circle(76, 112, 9) },
      { id: 'joseph', label: 'Joseph', d: poly([[110, 182], [128, 108], [146, 182]]) },
      { id: 'joseph-head', label: 'Joseph’s face', d: circle(128, 104, 9) },
      { id: 'manger', label: 'Manger', d: poly([[82, 160], [118, 160], [112, 182], [88, 182]]) },
      { id: 'baby', label: 'Baby Jesus', d: ellipse(100, 156, 14, 7) },
    ],
  },
  {
    id: 'good-shepherd',
    title: 'The Good Shepherd',
    theme: 'saints',
    regions: [
      bg('Sky'),
      { id: 'sun', label: 'Sun', d: circle(160, 36, 16) },
      { id: 'hill', label: 'Hill', d: 'M0 150 Q100 110 200 150 V200 H0 Z' },
      { id: 'robe', label: 'Robe', d: poly([[70, 182], [86, 92], [114, 92], [130, 182]]) },
      { id: 'face', label: 'Face', d: circle(100, 80, 13) },
      { id: 'staff', label: 'Staff', d: 'M138 182 V70 Q138 54 152 54 Q166 54 166 68 H160 Q160 60 152 60 Q144 60 144 70 V182 Z' },
      { id: 'sheep', label: 'Sheep', d: ellipse(56, 168, 22, 14) },
      { id: 'sheep-head', label: 'Sheep’s head', d: ellipse(32, 160, 8, 7) },
    ],
  },
  {
    id: 'dove-of-peace',
    title: 'Dove of Peace',
    theme: 'creation',
    regions: [
      bg('Sky'),
      { id: 'sun', label: 'Sun', d: circle(150, 50, 24) },
      { id: 'body', label: 'Dove', d: 'M40 110 Q80 80 130 96 Q160 100 170 90 Q166 110 140 118 Q100 136 60 124 Z' },
      { id: 'wing', label: 'Wing', d: 'M80 100 Q90 40 130 50 Q120 80 110 104 Z' },
      { id: 'tail', label: 'Tail', d: poly([[44, 112], [14, 98], [20, 126]]) },
      { id: 'leaf-1', label: 'Olive leaf', d: ellipse(176, 104, 8, 4) },
      { id: 'leaf-2', label: 'Olive leaf', d: ellipse(184, 116, 8, 4) },
      { id: 'cloud', label: 'Cloud', d: 'M30 170 Q40 150 60 160 Q76 144 96 160 Q116 152 120 172 Z' },
    ],
  },
  {
    id: 'angel',
    title: 'Guardian Angel',
    theme: 'saints',
    regions: [
      bg('Sky'),
      { id: 'wing-left', label: 'Left wing', d: 'M90 90 Q40 60 30 130 Q60 120 90 120 Z' },
      { id: 'wing-right', label: 'Right wing', d: 'M110 90 Q160 60 170 130 Q140 120 110 120 Z' },
      { id: 'robe', label: 'Robe', d: poly([[72, 186], [88, 86], [112, 86], [128, 186]]) },
      { id: 'face', label: 'Face', d: circle(100, 70, 14) },
      { id: 'halo', label: 'Halo', d: ring(100, 46, 18, 12), evenOdd: true },
      { id: 'hands', label: 'Hands', d: ellipse(100, 120, 8, 6) },
      { id: 'star', label: 'Star', d: star(160, 34, 10, 4) },
    ],
  },
  {
    id: 'church-bell',
    title: 'Church Bell',
    theme: 'mass',
    regions: [
      bg(),
      { id: 'beam', label: 'Beam', d: rect(40, 26, 120, 14) },
      { id: 'yoke', label: 'Top', d: rect(90, 40, 20, 14) },
      { id: 'bell', label: 'Bell', d: 'M70 140 Q72 60 100 54 Q128 60 130 140 Q150 146 150 152 H50 Q50 146 70 140 Z' },
      { id: 'band', label: 'Band', d: rect(66, 120, 68, 8) },
      { id: 'clapper', label: 'Clapper', d: circle(100, 162, 9) },
      { id: 'rope', label: 'Rope', d: rect(97, 172, 6, 26) },
    ],
    lines: ['M36 110 Q28 120 36 130 M164 110 Q172 120 164 130'],
  },
  {
    id: 'easter-lily',
    title: 'Easter Lily',
    theme: 'seasons',
    regions: [
      bg(),
      { id: 'petal-left', label: 'Left petal', d: 'M100 80 Q60 40 40 60 Q60 80 100 96 Z' },
      { id: 'petal-right', label: 'Right petal', d: 'M100 80 Q140 40 160 60 Q140 80 100 96 Z' },
      { id: 'petal-middle', label: 'Middle petal', d: 'M100 96 Q84 50 100 24 Q116 50 100 96 Z' },
      { id: 'stem', label: 'Stem', d: rect(97, 96, 6, 70) },
      { id: 'leaf-left', label: 'Left leaf', d: 'M98 140 Q70 130 60 110 Q84 116 98 132 Z' },
      { id: 'leaf-right', label: 'Right leaf', d: 'M102 150 Q130 140 140 120 Q116 126 102 142 Z' },
      { id: 'pot', label: 'Pot', d: poly([[70, 166], [130, 166], [122, 196], [78, 196]]) },
    ],
  },
  {
    id: 'sacred-heart',
    title: 'Sacred Heart',
    theme: 'saints',
    regions: [
      bg(),
      { id: 'rays', label: 'Rays', d: star(100, 110, 92, 60, 12) },
      { id: 'heart', label: 'Heart', d: 'M100 176 C40 130 30 92 60 72 C80 60 95 70 100 84 C105 70 120 60 140 72 C170 92 160 130 100 176 Z' },
      { id: 'thorns', label: 'Crown of thorns', d: 'M58 106 Q100 126 142 106 L140 116 Q100 136 60 116 Z' },
      { id: 'flames', label: 'Flames', d: 'M88 64 Q92 40 100 30 Q108 40 112 64 Z' },
      { id: 'cross', label: 'Cross', d: cross(100, 12, 30, 18, 5) },
    ],
  },
  {
    id: 'advent-wreath',
    title: 'Advent Wreath',
    theme: 'seasons',
    regions: [
      bg(),
      { id: 'wreath', label: 'Wreath', d: ellipse(100, 150, 80, 26) + ' ' + ellipse(100, 150, 52, 14), evenOdd: true },
      { id: 'candle-1', label: 'First candle', d: rect(36, 96, 14, 54) },
      { id: 'candle-2', label: 'Second candle', d: rect(74, 84, 14, 60) },
      { id: 'candle-3', label: 'Third candle', d: rect(112, 84, 14, 60) },
      { id: 'candle-4', label: 'Fourth candle', d: rect(150, 96, 14, 54) },
      { id: 'flame-1', label: 'Flame', d: 'M43 78 Q49 88 43 94 Q37 88 43 78 Z' },
      { id: 'flame-2', label: 'Flame', d: 'M81 66 Q87 76 81 82 Q75 76 81 66 Z' },
      { id: 'bow', label: 'Ribbon', d: poly([[92, 170], [100, 178], [108, 170], [112, 190], [100, 182], [88, 190]]) },
    ],
  },
  {
    id: 'palm-branch',
    title: 'Palm Sunday Branch',
    theme: 'seasons',
    regions: [
      bg(),
      { id: 'sun', label: 'Sun', d: circle(40, 40, 18) },
      { id: 'stem', label: 'Stem', d: 'M60 190 Q100 110 160 30 L164 34 Q106 114 66 192 Z' },
      ...Array.from({ length: 8 }, (_, i): Region => {
        const t = 0.15 + i * 0.1;
        const x = 62 + (160 - 62) * t;
        const y = 190 - (190 - 30) * t;
        const side = i % 2 === 0 ? -1 : 1;
        return { id: 'leaf-' + (i + 1), label: 'Palm leaf', d: 'M' + x.toFixed(1) + ' ' + y.toFixed(1) + ' Q' + (x + side * 30).toFixed(1) + ' ' + (y + 4).toFixed(1) + ' ' + (x + side * 40).toFixed(1) + ' ' + (y + 22).toFixed(1) + ' Q' + (x + side * 14).toFixed(1) + ' ' + (y + 14).toFixed(1) + ' ' + x.toFixed(1) + ' ' + y.toFixed(1) + ' Z' };
      }),
    ],
  },
  {
    id: 'star-of-the-sea',
    title: 'Our Lady, Star of the Sea',
    theme: 'saints',
    regions: [
      bg('Sky'),
      { id: 'star', label: 'Star', d: star(100, 26, 16, 7) },
      { id: 'mantle', label: 'Mantle', d: poly([[60, 170], [86, 64], [114, 64], [140, 170]]) },
      { id: 'dress', label: 'Dress', d: poly([[84, 170], [94, 90], [106, 90], [116, 170]]) },
      { id: 'face', label: 'Face', d: circle(100, 60, 12) },
      { id: 'veil', label: 'Veil', d: 'M84 62 Q86 40 100 40 Q114 40 116 62 Q100 52 84 62 Z' },
      { id: 'sea', label: 'Sea', d: 'M0 170 Q25 160 50 170 Q75 180 100 170 Q125 160 150 170 Q175 180 200 170 V200 H0 Z' },
      { id: 'boat', label: 'Boat', d: 'M140 160 H184 L176 172 H148 Z' },
    ],
  },
  {
    id: 'st-francis-birds',
    title: 'St Francis and the Birds',
    theme: 'saints',
    regions: [
      bg('Sky'),
      { id: 'tree', label: 'Tree', d: circle(40, 70, 30) },
      { id: 'trunk', label: 'Trunk', d: rect(34, 96, 12, 90) },
      { id: 'habit', label: 'Habit', d: poly([[92, 186], [106, 90], [134, 90], [148, 186]]) },
      { id: 'face', label: 'Face', d: circle(120, 78, 13) },
      { id: 'cord', label: 'Cord', d: rect(108, 124, 24, 5) },
      { id: 'bird-1', label: 'Bird', d: 'M150 60 Q160 50 172 58 Q162 62 150 60 Z' },
      { id: 'bird-2', label: 'Bird', d: 'M160 96 Q170 86 182 94 Q172 98 160 96 Z' },
      { id: 'bird-3', label: 'Bird', d: 'M70 110 Q80 100 92 108 Q82 112 70 110 Z' },
      { id: 'grass', label: 'Grass', d: rect(0, 186, 200, 14) },
    ],
  },
];

export const PAGES: ColouringPage[] = [...PAGES_BIG, ...[...PAGES_WAVE2, ...PAGES_WAVE3].map(enrichPage), ...PAGES_SAINTS, ...PAGES_WAVE4];

export const BIG_SHAPES = 'Big shapes (ages 2–4)' as const;
export const CATEGORIES = [BIG_SHAPES, 'At Mass', 'Saints', 'Sacraments', 'Liturgical Seasons', 'Scripture Stories', 'Marian & Symbols'] as const;
export type Category = (typeof CATEGORIES)[number];

const CATEGORY_OF: Record<string, Category> = {
  'chalice-host': 'At Mass', 'stained-glass-cross': 'At Mass', 'sanctuary-lamp': 'At Mass', 'church-bell': 'At Mass', altar: 'At Mass', missal: 'At Mass', cruets: 'At Mass', thurible: 'At Mass', 'processional-cross': 'At Mass',
  'good-shepherd': 'Saints', angel: 'Saints', 'st-francis-birds': 'Saints', 'sacred-heart': 'Saints',
  rosary: 'Sacraments', 'baptismal-font': 'Sacraments', 'wedding-rings': 'Sacraments', confirmation: 'Sacraments', 'holy-oils': 'Sacraments', keys: 'Sacraments',
  nativity: 'Liturgical Seasons', 'easter-lily': 'Liturgical Seasons', 'advent-wreath': 'Liturgical Seasons', 'palm-branch': 'Liturgical Seasons', epiphany: 'Liturgical Seasons', 'ash-wednesday': 'Liturgical Seasons', 'empty-tomb': 'Liturgical Seasons', 'pentecost-flames': 'Liturgical Seasons', 'christmas-star': 'Liturgical Seasons',
  'dove-of-peace': 'Scripture Stories', 'noahs-ark': 'Scripture Stories', jonah: 'Scripture Stories', 'loaves-fishes': 'Scripture Stories', 'burning-bush': 'Scripture Stories', 'fishing-boat': 'Scripture Stories', 'david-goliath': 'Scripture Stories',
  'star-of-the-sea': 'Marian & Symbols', 'crown-of-stars': 'Marian & Symbols', 'rose-for-mary': 'Marian & Symbols', 'anchor-of-hope': 'Marian & Symbols', 'chi-rho': 'Marian & Symbols', ichthys: 'Marian & Symbols', 'lamb-of-god': 'Marian & Symbols',
};

for (const id of SAINT_PAGE_IDS) CATEGORY_OF[id] = 'Saints';
for (const id of BIG_PAGE_IDS) CATEGORY_OF[id] = BIG_SHAPES;
const WAVE4_CATEGORY: Record<ColouringPage['theme'], Category> = { saints: 'Saints', creation: 'Scripture Stories', seasons: 'Liturgical Seasons', sacraments: 'Sacraments', mass: 'At Mass' };
for (const p of PAGES_WAVE4) CATEGORY_OF[p.id] = WAVE4_CATEGORY[p.theme];
CATEGORY_OF['celtic-cross'] = 'Marian & Symbols';
CATEGORY_OF['paschal-candle'] = 'Marian & Symbols';
CATEGORY_OF['baptism-shell'] = 'Sacraments';

export function categoryOf(page: ColouringPage | string): Category {
  return CATEGORY_OF[typeof page === 'string' ? page : page.id] ?? 'Marian & Symbols';
}

export function pagesByCategory(): { category: Category; pages: ColouringPage[] }[] {
  return CATEGORIES.map((category) => ({ category, pages: PAGES.filter((p) => categoryOf(p) === category) })).filter((g) => g.pages.length > 0);
}

/** Calm, church-safe colours. */
export const QUIET_PALETTE = ['#C9A45C', '#E9D8A6', '#B23A3A', '#D58AA6', '#6B4C8A', '#3B5B92', '#7FA6C9', '#3E7A52', '#A3C49A', '#8C6A32', '#F4EFE4', '#5A4E66'] as const;

/** Line weight for a page: bold outlines for the Big shapes pages. */
export function outlineWidth(page: ColouringPage): number {
  return page.big ? 3.4 : 1.6;
}

export function pageById(id: string): ColouringPage | null {
  return PAGES.find((p) => p.id === id) ?? null;
}
