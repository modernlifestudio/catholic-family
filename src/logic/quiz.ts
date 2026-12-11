/** Questions plus the closing word puzzle, if the quiz has one. */
export function quizTotal(quiz: { questions: unknown[]; puzzle?: unknown | null }): number {
  return quiz.questions.length + (quiz.puzzle ? 1 : 0);
}
