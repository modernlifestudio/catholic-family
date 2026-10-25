import { useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';
import { AppText, Button, Card, EmptyState, PremiumPanel, Screen } from '../../components/ui';
import { bibleStories, planSource, quizzes, resolveCycle, saints, virtueLessons } from '../../content/catalog';
import { buildDayPlan } from '../../logic/plan';
import {
  matchRound,
  memoryDeck,
  mulberry32,
  orderIsCorrect,
  orderRound,
  questionsFromQuizzes,
  seedFrom,
  shuffle,
  whoAmIRound,
  type MemoryCard,
} from '../../logic/games';
import { gameLocked } from '../../logic/premium';
import { localIso } from '../../logic/dates';
import { familyYear } from '../../logic/family';
import type { AgeBand } from '../../content/types';
import { useFamily } from '../../state/FamilyContext';
import { colors } from '../../theme/tokens';

export default function GameScreen() {
  const { kind } = useLocalSearchParams<{ kind: string }>();
  const { ageBand, childId, isPremium, family, markTask } = useFamily();
  const [round, setRound] = useState(0);
  const seed = seedFrom(`${kind}:${childId}:${ageBand}:${family?.previewDate ?? localIso()}:${round}`);
  const rng = useMemo(() => mulberry32(seed), [seed]);

  if (!kind) return null;
  if (gameLocked(kind, isPremium)) {
    return (
      <Screen back title="Game">
        <PremiumPanel />
      </Screen>
    );
  }

  if (kind === 'who-am-i') return <Who key={seed} rng={rng} age={ageBand} onNext={() => setRound(round + 1)} />;
  if (kind === 'memory') return <Memory key={seed} rng={rng} age={ageBand} />;
  if (kind === 'order') return <Order key={seed} rng={rng} age={ageBand} />;
  if (kind === 'match') return <Match key={seed} rng={rng} />;
  if (kind === 'calendar' || kind === 'symbols') return <QuestionGame key={seed} rng={rng} theme={kind === 'calendar' ? 'liturgical' : 'symbol'} age={ageBand} />;
  if (kind === 'virtue') {
    const date = family?.previewDate ?? localIso();
    const plan = buildDayPlan(date, ageBand, planSource(resolveCycle(family ? familyYear(family) : 'auto', date)));
    const lesson = plan.virtueLesson ?? virtueLessons.find((item) => item.ageGroup === ageBand && item.weekNumber === 1);
    return (
      <Screen back title="Virtue challenge" kicker="From the virtue lessons">
        {lesson ? (
          <Card>
            <AppText variant="heading">{lesson.title}</AppText>
            <AppText>{lesson.body.replace(/[#*]/g, '')}</AppText>
            <Button
              label="We practised this today"
              onPress={() => family?.previewDate && markTask(family.previewDate, 'virtue')}
            />
          </Card>
        ) : (
          <EmptyState title="No lesson for this age" body="Open a library date in Settings, then come back." />
        )}
      </Screen>
    );
  }
  return (
    <Screen back title="Game">
      <EmptyState title="Unknown game" body="Choose a game from Discover." />
    </Screen>
  );
}

function Who({ rng, age, onNext }: { rng: () => number; age: AgeBand; onNext: () => void }) {
  const round = useMemo(() => whoAmIRound(saints, age, rng), [rng, age]);
  const [shown, setShown] = useState(1);
  const [result, setResult] = useState<string | null>(null);
  if (!round) return <EmptyState title="Not enough roster clues" body="The saints roster did not yield a round." />;
  return (
    <Screen back title="Who am I?" kicker="Roster clues only">
      <AppText variant="small">These sentences use the role, feast date, and patronage fields. They are not a biography.</AppText>
      {round.clues.slice(0, shown).map((clue) => (
        <Card key={clue}>
          <AppText>{clue}</AppText>
        </Card>
      ))}
      {shown < round.clues.length ? <Button label="Another clue" tone="secondary" onPress={() => setShown(shown + 1)} /> : null}
      {round.choices.map((choice) => (
        <Button
          key={choice.id}
          label={choice.name}
          tone="secondary"
          onPress={() => setResult(choice.id === round.saintId ? 'That is the roster entry.' : `The roster entry is ${round.name}.`)}
        />
      ))}
      {result ? <AppText>{result}</AppText> : null}
      {result ? <Button label="Another saint" onPress={onNext} /> : null}
    </Screen>
  );
}

function Memory({ rng, age }: { rng: () => number; age: string }) {
  const deck = useMemo(() => memoryDeck(saints, age === '2-4' || age === '5-7' ? 3 : 6, rng), [rng, age]);
  const [up, setUp] = useState<string[]>([]);
  const [known, setKnown] = useState<string[]>([]);
  const flip = (card: MemoryCard) => {
    if (known.includes(card.pairId) || up.includes(card.key) || up.length === 2) return;
    const next = [...up, card.key];
    setUp(next);
    if (next.length === 2) {
      const [a, b] = next.map((key) => deck.find((item) => item.key === key)!);
      if (a.pairId === b.pairId) {
        setKnown((current) => [...current, a.pairId]);
        setUp([]);
      } else {
        setTimeout(() => setUp([]), 700);
      }
    }
  };
  const won = known.length * 2 === deck.length && deck.length > 0;
  return (
    <Screen back title="Memory cards" kicker="Name and patronage">
      <AppText variant="small">Pairs come from the saints roster. The second card is the first patronage listed.</AppText>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {deck.map((card) => {
          const open = up.includes(card.key) || known.includes(card.pairId);
          return (
            <Pressable
              key={card.key}
              accessibilityRole="button"
              accessibilityLabel={open ? card.face : 'Hidden card'}
              onPress={() => flip(card)}
              style={{
                width: '47%',
                minHeight: 72,
                borderRadius: 14,
                backgroundColor: open ? colors.surface : colors.ink,
                alignItems: 'center',
                justifyContent: 'center',
                padding: 8,
                borderWidth: 1,
                borderColor: colors.line,
              }}
            >
              <AppText color={open ? colors.ink : '#F7F1E6'} style={{ textAlign: 'center' }}>
                {open ? card.face : '·'}
              </AppText>
            </Pressable>
          );
        })}
      </View>
      {won ? <AppText variant="heading">All pairs found.</AppText> : null}
    </Screen>
  );
}

function Order({ rng, age }: { rng: () => number; age: string }) {
  const count = age === '2-4' ? 3 : 4;
  const stories = bibleStories.filter((story) => story.kind === 'bible-story' && story.ageGroup === age);
  const round = useMemo(() => orderRound(stories, count, rng), [stories, count, rng]);
  const [items, setItems] = useState(round?.items ?? []);
  const [message, setMessage] = useState<string | null>(null);
  if (!round) {
    return (
      <Screen back title="Story order">
        <EmptyState title="Not enough stories" body="This age band does not have a consecutive run in the roster." />
      </Screen>
    );
  }
  const move = (index: number, delta: number) => {
    const next = [...items];
    const target = index + delta;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    setItems(next);
  };
  return (
    <Screen back title="Bible story order" kicker="Weekly roster order">
      <AppText>{round.prompt}</AppText>
      {items.map((item, index) => (
        <Card key={item.id}>
          <AppText variant="heading">
            {index + 1}. {item.title}
          </AppText>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Button label="Up" tone="secondary" onPress={() => move(index, -1)} />
            <Button label="Down" tone="secondary" onPress={() => move(index, 1)} />
          </View>
        </Card>
      ))}
      <Button
        label="Check order"
        onPress={() =>
          setMessage(
            orderIsCorrect(items)
              ? 'That matches the library’s weekly order.'
              : 'Not yet. The library’s order follows the week numbers on the story roster.',
          )
        }
      />
      {message ? <AppText>{message}</AppText> : null}
    </Screen>
  );
}

function Match({ rng }: { rng: () => number }) {
  const pairs = useMemo(() => matchRound(saints, 4, rng), [rng]);
  const patrons = useMemo(() => shuffle(pairs.map((pair) => pair.patronage), rng), [pairs, rng]);
  const [left, setLeft] = useState<string | null>(null);
  const [done, setDone] = useState<string[]>([]);
  const [note, setNote] = useState<string | null>(null);
  const choosePatron = (patronage: string) => {
    if (!left) return;
    const pair = pairs.find((item) => item.id === left);
    if (pair && pair.patronage === patronage) {
      setDone((current) => [...current, left]);
      setNote('That patronage is the one stored for this saint.');
    } else setNote('Those two fields are not paired in the roster.');
    setLeft(null);
  };
  return (
    <Screen back title="Saint matching" kicker="Roster fields">
      <AppText variant="small">Tap a name, then the patronage listed for that saint.</AppText>
      {pairs.map((pair) => (
        <Button key={pair.id} label={done.includes(pair.id) ? `${pair.name} ✓` : pair.name} tone={left === pair.id ? 'primary' : 'secondary'} onPress={() => setLeft(pair.id)} disabled={done.includes(pair.id)} />
      ))}
      {patrons.map((patronage) => (
        <Button key={patronage} label={patronage} tone="ghost" onPress={() => choosePatron(patronage)} />
      ))}
      {note ? <AppText>{note}</AppText> : null}
      {done.length === pairs.length ? <AppText variant="heading">All four pairs match the roster.</AppText> : null}
    </Screen>
  );
}

function QuestionGame({ rng, theme, age }: { rng: () => number; theme: 'liturgical' | 'symbol'; age: string }) {
  const questions = useMemo(
    () => questionsFromQuizzes(quizzes.filter((quiz) => quiz.ageGroup === age), theme, 5, rng),
    [rng, theme, age],
  );
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  if (!questions.length) {
    return (
      <Screen back title="Questions">
        <EmptyState title="No matching quizzes" body="This age band has no quiz theme for this game." />
      </Screen>
    );
  }
  if (index >= questions.length) {
    return (
      <Screen back title={theme === 'liturgical' ? 'Liturgical challenge' : 'Symbol cards'}>
        <AppText variant="heading">That is the end of this set.</AppText>
      </Screen>
    );
  }
  const question = questions[index];
  if (!question) {
    return (
      <Screen back title="Questions">
        <EmptyState title="No matching quizzes" body="This age band has no quiz theme for this game." />
      </Screen>
    );
  }
  return (
    <Screen back title={theme === 'liturgical' ? 'Liturgical challenge' : 'Symbol cards'} kicker={question.sourceTitle}>
      <AppText variant="heading">{question.prompt}</AppText>
      {question.choices.map((choice, choiceIndex) => (
        <Button key={choice} label={choice} tone="secondary" onPress={() => setPicked(choiceIndex)} disabled={picked != null} />
      ))}
      {picked != null ? (
        <>
          <AppText>Stored answer: “{question.choices[question.answerIndex]}”.</AppText>
          <Button
            label={index + 1 < questions.length ? 'Next question' : 'Done'}
            onPress={() => {
              setPicked(null);
              setIndex(Math.min(index + 1, questions.length));
            }}
          />
        </>
      ) : null}
      {index >= questions.length ? <AppText>That is the end of this set.</AppText> : null}
    </Screen>
  );
}
