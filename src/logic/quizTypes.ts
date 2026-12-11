import type { QuizQuestion } from '../content/types';

/** A stable shuffle (same order each time a question is shown), so nothing jumps around. */
export function stableShuffle<T>(items: T[], seed: string): T[] {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i += 1) h = Math.imul(h ^ seed.charCodeAt(i), 16777619) >>> 0;
  const out = [...items];
  for (let i = out.length - 1; i > 0; i -= 1) {
    h = Math.imul(h ^ (h >>> 15), 2246822519) >>> 0;
    const j = h % (i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  if (out.length > 1 && out.every((v, i) => v === items[i])) out.push(out.shift() as T);
  return out;
}

export function checkOrder(expected: string[], picked: string[]): boolean {
  return expected.length === picked.length && expected.every((item, i) => item === picked[i]);
}

export function checkMatch(pairs: [string, string][], chosen: Record<string, string>): boolean {
  return pairs.every(([left, right]) => chosen[left] === right);
}

export type QuestionKind = 'choice' | 'order' | 'match';

export function questionKind(q: QuizQuestion): QuestionKind {
  if (q.type === 'order' && q.order && q.order.length > 1) return 'order';
  if (q.type === 'match' && q.pairs && q.pairs.length > 1) return 'match';
  return 'choice';
}

/** The references line under an answer: CCC numbers and Scripture citations. */
export function refsLine(refs: string[] | undefined): string {
  return (refs ?? []).filter(Boolean).join(' · ');
}
