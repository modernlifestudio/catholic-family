/**
 * Quiet mode for the Mass Follower: no sound, no vibration and nothing that starts on its own.
 * The Mass files import no audio, speech or haptics modules (a test checks this).
 */
export const MASS_QUIET = { sound: false, vibration: false, autoAdvance: false } as const;

export function nextStepIndex(current: number, total: number): number {
  return Math.min(current + 1, Math.max(total - 1, 0));
}
export function previousStepIndex(current: number): number {
  return Math.max(current - 1, 0);
}
