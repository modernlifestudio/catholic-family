/** Questions plus the closing word puzzle, if the quiz has one. */
export function quizTotal(quiz: { questions: unknown[]; puzzle?: unknown | null }): number {
  return quiz.questions.length + (quiz.puzzle ? 1 : 0);
}

/** A quiz session is never a single question: thin quizzes are topped up to this many. */
export const MIN_SESSION_QUESTIONS = 5;

/**
 * Tops a short quiz up with questions from other quizzes in the same age group, chosen in a fixed order
 * from the quiz id, never repeating a prompt and only from quizzes this family can open.
 */
export function topUpQuiz<Q extends { prompt: string }, T extends { id: string; ageGroup: string; order: number; questions: Q[] }>(
  quiz: T,
  pool: T[],
  canOpen: (other: T) => boolean,
  min: number = MIN_SESSION_QUESTIONS,
): T {
  if (quiz.questions.length >= min) return quiz;
  const seen = new Set(quiz.questions.map((q) => q.prompt));
  const others = pool.filter((o) => o.id !== quiz.id && o.ageGroup === quiz.ageGroup && canOpen(o));
  let h = 0;
  for (const ch of quiz.id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const extra: Q[] = [];
  for (let i = 0; i < others.length && quiz.questions.length + extra.length < min; i += 1) {
    const other = others[(h + i * 7) % others.length];
    for (const q of other.questions) {
      if (quiz.questions.length + extra.length >= min) break;
      if (seen.has(q.prompt)) continue;
      seen.add(q.prompt);
      extra.push(q);
    }
  }
  return { ...quiz, questions: [...quiz.questions, ...extra] };
}
