import * as Haptics from 'expo-haptics';
import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { AppText, Button, Card, EmptyState, Field, PremiumPanel, Screen, Sources } from '../../components/ui';
import { getQuiz } from '../../content/catalog';
import { quizLocked } from '../../logic/premium';
import { useFamily } from '../../state/FamilyContext';

export default function QuizScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const quiz = id ? getQuiz(id) : null;
  const { isPremium, markProgress } = useFamily();
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [puzzle, setPuzzle] = useState('');
  const [puzzleDone, setPuzzleDone] = useState(false);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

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
            {score} of {quiz.questions.length + (quiz.puzzle ? 1 : 0)} matched the library
          </AppText>
          <AppText variant="small">There is no streak and no leaderboard. You can leave it here.</AppText>
          <Button label="Mark quiz complete" onPress={() => markProgress('quiz', quiz.id, 'completed')} />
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
            onPress={() => {
              const ok = puzzle.trim().toLowerCase() === quiz.puzzle!.answer.trim().toLowerCase();
              setPuzzleDone(true);
              if (ok) setScore((value) => value + 1);
            }}
          />
          {puzzleDone ? (
            <>
              <AppText>The library’s answer is “{quiz.puzzle.answer}”.</AppText>
              <Button label="Finish" onPress={() => setFinished(true)} />
            </>
          ) : null}
        </Card>
      ) : null}
      <Sources sources={quiz.sources} cccRefs={quiz.cccRefs} scriptureRefs={quiz.scriptureRefs} status={quiz.reviewStatus} />
    </Screen>
  );
}
