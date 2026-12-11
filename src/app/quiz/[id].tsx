import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { AppText, Banner, Button, Card, EmptyState, Field, PremiumPanel, Screen, Sources } from '../../components/ui';
import { getQuiz } from '../../content/catalog';
import { formatLong } from '../../logic/dates';
import { quizLocked } from '../../logic/premium';
import { quizTotal } from '../../logic/quiz';
import { useFamily } from '../../state/FamilyContext';

function localDay(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function backToGames() {
  if (router.canGoBack()) router.back();
  else router.replace('/(tabs)/games');
}

export default function QuizScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const quiz = id ? getQuiz(id) : null;
  const { isPremium, markProgress, progressFor } = useFamily();
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [puzzle, setPuzzle] = useState('');
  const [puzzleDone, setPuzzleDone] = useState(false);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [justMarked, setJustMarked] = useState(false);
  const [replaying, setReplaying] = useState(false);

  if (!quiz) {
    return (
      <Screen back title="Quiz">
        <EmptyState title="Quiz not found" body="This quiz is not in the library." />
      </Screen>
    );
  }
  if (quizLocked(quiz.order, isPremium)) {
    return (
      <Screen back title={quiz.title} kicker={quiz.theme}>
        <AppText>The questions stay hidden until Premium is on for this family.</AppText>
        <PremiumPanel />
      </Screen>
    );
  }

  const total = quizTotal(quiz);
  const saved = progressFor('quiz', quiz.id);
  const completed = saved?.status === 'completed';

  const restart = () => {
    setIndex(0);
    setPicked(null);
    setPuzzle('');
    setPuzzleDone(false);
    setScore(0);
    setFinished(false);
    setJustMarked(false);
    setReplaying(true);
  };

  // BUG_CF_009: record completion with the score and say so on screen.
  const markComplete = () => {
    markProgress('quiz', quiz.id, 'completed', { score, total });
    setJustMarked(true);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined);
  };

  // BUG_CF_010: reopening a finished quiz shows its saved result instead of silently starting over.
  if (completed && !replaying && !finished) {
    const day = saved?.updatedAt ? localDay(saved.updatedAt) : '';
    return (
      <Screen back title={quiz.title} kicker={`Ages ${quiz.ageGroup} · ${quiz.theme}`}>
        <Card>
          <AppText variant="label">Completed</AppText>
          <AppText variant="heading">
            {saved?.score != null ? `${saved.score} of ${saved.total ?? total} matched the library` : 'You finished this quiz'}
          </AppText>
          {day ? <AppText variant="small">Marked complete on {formatLong(day)}.</AppText> : null}
          {saved?.attempts && saved.attempts.length > 0 ? (
            <AppText variant="small">
              {saved.attempts.length === 1 ? '1 attempt' : saved.attempts.length + ' attempts'} · best {Math.max(...saved.attempts.map((a) => a.score))} of {saved.total ?? total} · {saved.attempts.slice(-3).map((a) => a.score + '/' + a.total).join(', ')}
            </AppText>
          ) : null}
          <View style={{ gap: 8, marginTop: 8 }}>
            <Button testID="quiz-play-again" label="Play again" onPress={restart} />
            <Button label="Back to Games" tone="secondary" onPress={backToGames} />
          </View>
        </Card>
        <Sources sources={quiz.sources} cccRefs={quiz.cccRefs} scriptureRefs={quiz.scriptureRefs} status={quiz.reviewStatus} />
      </Screen>
    );
  }

  const question = quiz.questions[index];
  const showPuzzle = !question && quiz.puzzle && !finished;

  const choose = async (choice: number) => {
    if (picked != null || !question) return;
    setPicked(choice);
    const correct = choice === question.answerIndex;
    if (correct) {
      setScore((value) => value + 1);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined);
    }
  };

  return (
    <Screen back title={quiz.title} kicker={`Ages ${quiz.ageGroup} · ${quiz.theme}`}>
      {finished ? (
        <Card>
          <AppText variant="heading">
            {score} of {total} matched the library
          </AppText>
          <AppText variant="small">There is no streak and no leaderboard. You can leave it here.</AppText>
          {justMarked ? (
            <View style={{ gap: 8, marginTop: 8 }}>
              <Banner text="Quiz marked complete. It is saved in your family’s progress." />
              <Button label="Back to Games" onPress={backToGames} />
              <Button label="Play again" tone="secondary" onPress={restart} />
            </View>
          ) : (
            <View style={{ marginTop: 8 }}>
              <Button testID="quiz-mark-complete" label="Mark quiz complete" icon="checkmark-circle-outline" onPress={markComplete} />
            </View>
          )}
        </Card>
      ) : null}
      {question && !finished ? (
        <Card>
          <AppText variant="label">
            Question {index + 1} of {quiz.questions.length}
          </AppText>
          <AppText variant="heading">{question.prompt}</AppText>
          {question.choices.map((choice, choiceIndex) => {
            const revealed = picked != null;
            return (
              <Button key={choice} label={choice} tone="secondary" onPress={() => choose(choiceIndex)} disabled={revealed} />
            );
          })}
          {picked != null ? (
            <View style={{ gap: 8 }}>
              <AppText>
                The library’s answer is “{question.choices[question.answerIndex]}”.
              </AppText>
              <Button
                label={index + 1 < quiz.questions.length || quiz.puzzle ? 'Next' : 'Finish'}
                onPress={() => {
                  if (index + 1 < quiz.questions.length) {
                    setIndex(index + 1);
                    setPicked(null);
                  } else if (quiz.puzzle) {
                    setIndex(quiz.questions.length);
                    setPicked(null);
                  } else setFinished(true);
                }}
              />
            </View>
          ) : null}
        </Card>
      ) : null}
      {showPuzzle && quiz.puzzle ? (
        <Card>
          <AppText variant="heading">{quiz.puzzle.prompt}</AppText>
          <Field label="Your letters" value={puzzle} onChangeText={setPuzzle} placeholder="Type the word" />
          <Button
            label="Check"
            disabled={puzzleDone}
            onPress={() => {
              if (puzzleDone) return;
              const ok = puzzle.trim().toLowerCase() === quiz.puzzle!.answer.trim().toLowerCase();
              setPuzzleDone(true);
              if (ok) setScore((value) => value + 1);
            }}
          />
          {puzzleDone ? (
            <>
              <AppText>The answer is “{quiz.puzzle.answer}”.</AppText>
              <Button label="Finish" onPress={() => setFinished(true)} />
            </>
          ) : null}
        </Card>
      ) : null}
      <Sources sources={quiz.sources} cccRefs={quiz.cccRefs} scriptureRefs={quiz.scriptureRefs} status={quiz.reviewStatus} />
    </Screen>
  );
}
