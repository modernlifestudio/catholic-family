import type { AgeBand, Saint } from '../content/types';

/** Calm difficulty levels: more cards, never a timer or a score to beat. */
export const GAME_LEVELS = ['gentle', 'standard', 'stretch'] as const;
export type GameLevel = (typeof GAME_LEVELS)[number];
export const LEVEL_LABELS: Record<GameLevel, string> = { gentle: 'Gentle', standard: 'Standard', stretch: 'Stretch' };

export const GAME_PACKS = ['all', 'this-month', 'patrons-of-family'] as const;
export type GamePack = (typeof GAME_PACKS)[number];
export const PACK_LABELS: Record<GamePack, string> = { all: 'All saints', 'this-month': 'Saints of this month', 'patrons-of-family': 'Family and children' };

const BASE: Record<AgeBand, number> = { '2-4': 2, '5-7': 3, '8-11': 4, '12-14': 5, '15-18': 6 };

export function memoryPairs(age: AgeBand, level: GameLevel): number {
  return Math.max(2, Math.min(10, BASE[age] + (level === 'gentle' ? -1 : level === 'stretch' ? 2 : 0)));
}

export function matchCount(age: AgeBand, level: GameLevel): number {
  return Math.max(2, Math.min(7, BASE[age] - 1 + (level === 'gentle' ? -1 : level === 'stretch' ? 2 : 0)));
}

export function orderCount(age: AgeBand, level: GameLevel): number {
  const base = age === '2-4' ? 3 : 4;
  return Math.max(3, Math.min(6, base + (level === 'gentle' ? -1 : level === 'stretch' ? 1 : 0)));
}

/** Saints for a pack; falls back to everyone when a pack is too small for the board. */
export function packSaints(saints: Saint[], pack: GamePack, month: number, needed: number): Saint[] {
  const usable = saints.filter((s) => s.patronage[0]);
  let chosen = usable;
  if (pack === 'this-month') chosen = usable.filter((s) => Number(s.feastDate.slice(0, 2)) === month);
  if (pack === 'patrons-of-family') chosen = usable.filter((s) => s.patronage.some((p) => /famil|child|mother|father|parent|young|student|school/i.test(p)));
  return chosen.length >= needed ? chosen : usable;
}

/** Saved rotation: each new deck moves on, so boards do not repeat through the day or across days. */
export type Rotation = Record<string, number>;
export function bump(rotation: Rotation, key: string): Rotation {
  return { ...rotation, [key]: (rotation[key] ?? 0) + 1 };
}
