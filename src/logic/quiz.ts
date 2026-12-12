/** Questions plus the closing word puzzle, if the quiz has one. */
export function quizTotal(quiz: { questions: unknown[]; puzzle?: unknown | null }): number {
  return quiz.questions.length + (quiz.puzzle ? 1 : 0);
}

/** Every quiz carries at least this many questions of its own (Build 14 removed cross-quiz pooling). */
export const MIN_SESSION_QUESTIONS = 5;
