import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { View } from 'react-native';
import { AppText, Banner, Button, Card, EmptyState, Field, PremiumPanel, Screen, Sources } from '../../components/ui';
import { getQuiz, quizzes } from '../../content/catalog';
import { formatLong } from '../../logic/dates';
import { quizLocked } from '../../logic/premium';
import { quizTotal, topUpQuiz } from '../../logic/quiz';
import { checkMatch, checkOrder, questionKind, refsLine, stableShuffle } from '../../logic/quizTypes';
import type { QuizQuestion } from '../../content/types';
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
  const { isPremium, markProgress, progressFor } = useFamily();
  const quiz = useMemo(() => {
    const found = id ? getQuiz(id) : null;
    return found ? topUpQuiz(found, quizzes, (other) => !quizLocked(other.order, isPremium)) : null;
  }, [id, isPremium]);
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
            {saved?.score != null ? `You answered ${saved.score} of ${saved.total ?? total} like the library` : 'You finished this quiz'}
          </AppText>
          {day ? <AppText variant="small">Marked complete on {formatLong(day)}.</AppText> : null}
          {saved?.attempts && saved.attempts.length > 0 ? (
            <AppText variant="small">
              {saved.attempts.length === 1 ? 'Played once' : 'Played ' + saved.attempts.length + ' times'}. Come back to it whenever you like.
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
            You answered {score} of {total} like the library
          </AppText>
          <AppText variant="small">Take it at your own pace. Each explanation is there to talk about together.</AppText>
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
          {questionKind(question) !== 'choice' ? (
            <ArrangeQuestion
              key={quiz.id + index}
              question={question}
              seed={quiz.id + ':' + index}
              done={picked != null}
              onDone={(ok) => {
                if (picked != null) return;
                setPicked(ok ? question.answerIndex : -1);
                if (ok) setScore((value) => value + 1);
              }}
            />
          ) : null}
          {questionKind(question) !== 'choice' ? null : question.choices.map((choice, choiceIndex) => {
            const revealed = picked != null;
            return (
              <Button key={choice} label={choice} tone="secondary" onPress={() => choose(choiceIndex)} disabled={revealed} />
            );
          })}
          {picked != null ? (
            <View style={{ gap: 8 }}>
              {questionKind(question) === 'choice' ? (
                <AppText>
                  The library’s answer is “{question.choices[question.answerIndex]}”.
                </AppText>
              ) : null}
              {question.explanation ? <AppText>{question.explanation}</AppText> : null}
              {refsLine(question.refs) ? <AppText variant="small">{refsLine(question.refs)}</AppText> : null}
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

/** Ordering and matching questions: tap items in order, or tap a left item then its partner. */
function ArrangeQuestion({ question, seed, done, onDone }: { question: QuizQuestion; seed: string; done: boolean; onDone: (ok: boolean) => void }) {
  const kind = questionKind(question);
  const [picked, setPicked] = useState<string[]>([]);
  const [left, setLeft] = useState<string | null>(null);
  const [chosen, setChosen] = useState<Record<string, string>>({});
  if (kind === 'order') {
    const items = stableShuffle(question.order ?? [], seed);
    const remaining = items.filter((item) => !picked.includes(item));
    return (
      <View style={{ gap: 8 }}>
        <AppText variant="small">Tap them in the right order.</AppText>
        {picked.length > 0 ? <AppText>{picked.map((item, i) => i + 1 + '. ' + item).join('\n')}</AppText> : null}
        {remaining.map((item) => (
          <Button key={item} label={item} tone="secondary" disabled={done} onPress={() => setPicked([...picked, item])} />
        ))}
        {!done && picked.length > 0 ? <Button label="Start again" tone="ghost" onPress={() => setPicked([])} /> : null}
        {!done && remaining.length === 0 ? <Button label="Check" onPress={() => onDone(checkOrder(question.order ?? [], picked))} /> : null}
        {done ? <AppText variant="small">Right order: {(question.order ?? []).join(' → ')}</AppText> : null}
      </View>
    );
  }
  const pairs = question.pairs ?? [];
  const rights = stableShuffle(pairs.map((p) => p[1]), seed);
  return (
    <View style={{ gap: 8 }}>
      <AppText variant="small">Tap an item on the left, then its partner.</AppText>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <View style={{ flex: 1, gap: 6 }}>
          {pairs.map(([l]) => (
            <Button key={l} label={chosen[l] ? l + ' ✓' : l} tone={left === l ? 'primary' : 'secondary'} disabled={done} onPress={() => setLeft(l)} />
          ))}
        </View>
        <View style={{ flex: 1, gap: 6 }}>
          {rights.map((r) => (
            <Button key={r} label={r} tone="secondary" disabled={done || !left} onPress={() => {
              if (!left) return;
              setChosen({ ...chosen, [left]: r });
              setLeft(null);
            }} />
          ))}
        </View>
      </View>
      {!done && Object.keys(chosen).length === pairs.length ? <Button label="Check" onPress={() => onDone(checkMatch(pairs, chosen))} /> : null}
      {done ? <AppText variant="small">{pairs.map(([l, r]) => l + ' → ' + r).join('\n')}</AppText> : null}
    </View>
  );
}
