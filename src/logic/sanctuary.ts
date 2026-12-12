/**
 * Household Candle Sanctuary: one quiet light for each day the family prayed.
 * It only ever grows. There are no streaks, no counts shown, and nothing is lost by a gap.
 */
/** Ten years of family prayer days are kept, so older candles are never lost. */
export const SANCTUARY_KEEP = 3660;
/** Each chapel bay holds this many candles; more bays open as the family keeps praying. */
export const CANDLES_PER_BAY = 42;
export const SANCTUARY_VISIBLE = CANDLES_PER_BAY;
/** Bay names (no numbers): the sanctuary grows into new side chapels. */
export const BAY_NAMES = ['Chapel of Faith', 'Chapel of Hope', 'Chapel of Charity', 'Lady Chapel', 'Chapel of St Joseph', 'Chapel of the Angels', 'Chapel of the Holy Family', 'Chapel of the Sacred Heart', 'Chapel of the Apostles', 'Chapel of the Saints', 'Chapel of Peace', 'Chapel of Light'] as const;
export const CANDLE_TIERS = [9, 9, 8, 8, 8] as const;

export type SanctuaryReason = 'prayer' | 'mass' | 'intention' | 'answered' | 'candle' | 'colouring';

export type SanctuaryState = { days: string[]; reasons?: Record<string, SanctuaryReason[]> };

export const EMPTY_SANCTUARY: SanctuaryState = { days: [], reasons: {} };

/** Adds today's light. Calling it again on the same day changes nothing but the reasons. */
export function recordLight(state: SanctuaryState, date: string, reason: SanctuaryReason): SanctuaryState {
  const days = state.days.includes(date) ? state.days : [...state.days, date].sort().slice(-SANCTUARY_KEEP);
  const reasons = { ...(state.reasons ?? {}) };
  const today = reasons[date] ?? [];
  if (!today.includes(reason)) reasons[date] = [...today, reason];
  for (const key of Object.keys(reasons)) if (!days.includes(key)) delete reasons[key];
  return { days, reasons };
}

export function litToday(state: SanctuaryState, date: string): boolean {
  return state.days.includes(date);
}

/** How many chapel bays the sanctuary has for this many lit days. Always at least one. */
export function bayCount(lit: number): number {
  return Math.max(1, Math.ceil(Math.max(0, lit) / CANDLES_PER_BAY));
}

/** Lights in each bay, oldest first. Every lit day appears exactly once; nothing is truncated. */
export function bayLights(lit: number): number[] {
  const n = bayCount(lit);
  return Array.from({ length: n }, (_, i) => Math.max(0, Math.min(CANDLES_PER_BAY, lit - i * CANDLES_PER_BAY)));
}

export function sanctuaryBays(state: SanctuaryState): number[] {
  return bayLights(state.days.length);
}

export function bayName(index: number): string {
  return BAY_NAMES[index % BAY_NAMES.length];
}

/** Lights in the newest bay (never shown as a number). */
export function visibleLights(state: SanctuaryState): number {
  const bays = sanctuaryBays(state);
  return bays[bays.length - 1];
}

/** Candle places in the chapel arch: rows from the bottom step to the top, in a 300 × 260 drawing. */
export function candlePlaces(): { x: number; y: number; row: number }[] {
  const out: { x: number; y: number; row: number }[] = [];
  CANDLE_TIERS.forEach((count, row) => {
    const y = 228 - row * 34;
    const width = 220 - row * 26;
    const start = 150 - width / 2;
    for (let i = 0; i < count; i += 1) out.push({ x: start + (i * width) / (count - 1), y, row });
  });
  return out;
}

export const SANCTUARY_COPY = {
  title: 'Our sanctuary',
  line: 'Each time your family prays, a quiet light stays here.',
  button: 'Light a candle for today',
  done: 'Today’s light is here.',
  empty: 'The first light is waiting. Pray together whenever you can.',
  after: 'Thank you for praying together.',
} as const;
