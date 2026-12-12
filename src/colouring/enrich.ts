import { circle, ellipse, poly, rect, ring, star } from './shapes';
import type { ColouringPage, Region } from './pages';

/**
 * Scenery for the original Quiet Pages, so every sheet reads as an illustrated page rather than a lone symbol.
 * Extra regions use an "x-" id prefix: existing saved colouring keeps working, because region ids never change.
 * "behind" regions sit just above the background (under the main picture); "front" regions sit on top at the edges.
 */
type Kit = 'church' | 'day' | 'night' | 'sea' | 'emblem' | 'water';

const KIT: Record<string, Kit> = {
  'chalice-host': 'church', 'sanctuary-lamp': 'church', 'church-bell': 'church', missal: 'church', cruets: 'church',
  thurible: 'church', 'processional-cross': 'church', altar: 'church', 'holy-oils': 'church', 'baptismal-font': 'church',
  'stained-glass-cross': 'church', 'advent-wreath': 'church',
  'good-shepherd': 'day', 'dove-of-peace': 'day', 'palm-branch': 'day', 'st-francis-birds': 'day', 'empty-tomb': 'day',
  'david-goliath': 'day', 'burning-bush': 'day', 'lamb-of-god': 'day', 'loaves-fishes': 'day',
  nativity: 'night', epiphany: 'night', 'christmas-star': 'night', angel: 'night',
  'star-of-the-sea': 'sea', 'noahs-ark': 'sea', jonah: 'sea', 'fishing-boat': 'sea', 'anchor-of-hope': 'sea',
  'sacred-heart': 'emblem', 'wedding-rings': 'emblem', keys: 'emblem', 'chi-rho': 'emblem', confirmation: 'emblem',
  'rose-for-mary': 'emblem', 'easter-lily': 'emblem', 'ash-wednesday': 'emblem',
  ichthys: 'water',
};

const cloud = (x: number, y: number, s = 1) =>
  'M' + x + ' ' + (y + 10 * s) + ' Q' + (x + 2 * s) + ' ' + y + ' ' + (x + 12 * s) + ' ' + (y + 2 * s) + ' Q' + (x + 18 * s) + ' ' + (y - 8 * s) + ' ' + (x + 28 * s) + ' ' + y +
  ' Q' + (x + 40 * s) + ' ' + (y - 2 * s) + ' ' + (x + 40 * s) + ' ' + (y + 10 * s) + ' Z';
const gull = (x: number, y: number) => 'M' + x + ' ' + y + ' Q' + (x + 6) + ' ' + (y - 6) + ' ' + (x + 12) + ' ' + y + ' Q' + (x + 18) + ' ' + (y - 6) + ' ' + (x + 24) + ' ' + y + ' Q' + (x + 18) + ' ' + (y - 3) + ' ' + (x + 12) + ' ' + (y + 3) + ' Q' + (x + 6) + ' ' + (y - 3) + ' ' + x + ' ' + y + ' Z';
const arch = (x: number) => 'M' + x + ' 120 V62 Q' + x + ' 40 ' + (x + 15) + ' 38 Q' + (x + 30) + ' 40 ' + (x + 30) + ' 62 V120 Z';
const flowers = (x: number) => [0, 1, 2].map((i) => circle(x + i * 9, 186 - (i % 2) * 5, 4)).join(' ');
const FRAME: Region = { id: 'x-frame', label: 'Border', d: rect(0, 0, 200, 200) + ' ' + rect(7, 7, 186, 186), evenOdd: true };
const rosette = (id: string, label: string, x: number, y: number): Region => ({ id, label, d: star(x, y, 7, 3.5, 8) });
const TOP_ROSETTES = [rosette('x-rosette-tl', 'Top left corner', 14, 14), rosette('x-rosette-tr', 'Top right corner', 186, 14)];
const ALL_ROSETTES = [...TOP_ROSETTES, rosette('x-rosette-bl', 'Bottom left corner', 14, 186), rosette('x-rosette-br', 'Bottom right corner', 186, 186)];

function kitRegions(kit: Kit, page: ColouringPage): { behind: Region[]; front: Region[] } {
  const has = (id: string) => page.regions.some((r) => r.id === id);
  switch (kit) {
    case 'church':
      return {
        behind: [
          { id: 'x-floor', label: 'Floor', d: rect(0, 168, 200, 32) },
          { id: 'x-tiles', label: 'Floor tiles', d: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => rect(i * 20 + (i % 2) * 0, 176 + (i % 2) * 10, 20, 10)).join(' ') },
          { id: 'x-window-left', label: 'Left window', d: arch(12) },
          { id: 'x-window-right', label: 'Right window', d: arch(158) },
        ],
        front: [FRAME, ...ALL_ROSETTES],
      };
    case 'day':
      return {
        behind: [
          { id: 'x-cloud-1', label: 'Cloud', d: cloud(18, 30) },
          { id: 'x-cloud-2', label: 'Cloud', d: cloud(138, 40, 0.9) },
          { id: 'x-far-hills', label: 'Far hills', d: 'M0 150 Q40 120 80 140 Q120 160 160 132 Q182 122 200 134 V200 H0 Z' },
        ],
        front: [{ id: 'x-flowers-left', label: 'Flowers', d: flowers(14) }, { id: 'x-flowers-right', label: 'Flowers', d: flowers(166) }, FRAME, ...TOP_ROSETTES],
      };
    case 'night':
      return {
        behind: [
          { id: 'x-stars', label: 'Stars', d: [[30, 60], [58, 24], [150, 22], [176, 58], [118, 40], [84, 46]].map(([x, y]) => star(x, y, 5, 2)).join(' ') },
          ...(has('moon') ? [] : [{ id: 'x-moon', label: 'Moon', d: 'M44 24 A14 14 0 1 0 58 44 A11 11 0 1 1 44 24 Z' }]),
          { id: 'x-far-hills', label: 'Far hills', d: 'M0 156 Q50 130 100 148 Q150 166 200 140 V200 H0 Z' },
          { id: 'x-path', label: 'Path', d: 'M84 200 Q96 182 110 176 Q120 172 126 168 L134 170 Q124 180 118 200 Z' },
        ],
        front: [FRAME, ...TOP_ROSETTES],
      };
    case 'sea':
      return {
        behind: [
          { id: 'x-cloud-1', label: 'Cloud', d: cloud(20, 26, 0.9) },
          { id: 'x-cloud-2', label: 'Cloud', d: cloud(140, 34, 0.8) },
          { id: 'x-gull-1', label: 'Seagull', d: gull(70, 30) },
          { id: 'x-gull-2', label: 'Seagull', d: gull(108, 48) },
        ],
        front: [{ id: 'x-foam', label: 'Sea foam', d: [20, 60, 100, 140, 180].map((x, i) => ellipse(x, 186 + (i % 2) * 4, 9, 3)).join(' ') }, FRAME, ...TOP_ROSETTES],
      };
    case 'emblem':
      return {
        behind: [
          { id: 'x-burst', label: 'Light', d: star(100, 100, 96, 62, 16) },
          { id: 'x-medallion', label: 'Medallion ring', d: ring(100, 100, 92, 86), evenOdd: true },
        ],
        front: [FRAME, ...ALL_ROSETTES],
      };
    case 'water':
      return {
        behind: [],
        front: [
          { id: 'x-bubbles', label: 'Bubbles', d: [[150, 40, 5], [162, 26, 4], [140, 22, 3]].map(([x, y, r]) => circle(x, y, r)).join(' ') },
          { id: 'x-shell', label: 'Shell', d: 'M22 190 Q30 168 44 190 Z' },
          { id: 'x-starfish', label: 'Starfish', d: star(172, 184, 9, 4, 5) },
          FRAME,
          ...TOP_ROSETTES,
        ],
      };
  }
}

/** Adds scenery to an original page. Saints pages (already 16+ regions) and unknown ids pass through unchanged. */
export function enrichPage(page: ColouringPage): ColouringPage {
  const kit = KIT[page.id];
  if (!kit) return page;
  const { behind, front } = kitRegions(kit, page);
  const [first, ...rest] = page.regions;
  const regions = first?.id === 'background' ? [first, ...behind, ...rest, ...front] : [...behind, ...page.regions, ...front];
  return { ...page, regions };
}
