import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Image, Pressable, View } from 'react-native';
import { AppText, Button, Card, Chip, EmptyState, Field, PremiumPanel, Screen } from '../../components/ui';
import { GAME_LEVELS, GAME_PACKS, LEVEL_LABELS, PACK_LABELS, matchCount, memoryPairs, orderCount, packSaints, type GameLevel, type GamePack } from '../../logic/gameDecks';
import { bumpRotation, loadRotation } from '../../state/gameRotation';
import { bibleStories, discussions, planSource, quizzes, resolveCycle, saints, virtueLessons } from '../../content/catalog';
import {
  MASS_PARTS,
  citationRound,
  massOrderIsCorrect,
  matchRound,
  memoryDeck,
  mulberry32,
  namePuzzle,
  orderIsCorrect,
  orderRound,
  questionsFromQuizzes,
  seedFrom,
  shuffle,
  virtueScene,
  whoAmIRound,
  type MemoryCard,
} from '../../logic/games';
import { extractQuestions } from '../../logic/text';
import { buildDayPlan } from '../../logic/plan';
import { familyYear } from '../../logic/family';
import { gameLocked } from '../../logic/premium';
import { localIso } from '../../logic/dates';
import type { AgeBand } from '../../content/types';
import { useFamily } from '../../state/FamilyContext';
import { art } from '../../theme/art';
import { colors, tiles } from '../../theme/tokens';

export default function GameScreen() {
  const { kind } = useLocalSearchParams<{ kind: string }>();
  const { ageBand, childId, isPremium, family, markTask } = useFamily();
  const [round, setRound] = useState(0);
  const [rotation, setRotation] = useState(0);
  const [level, setLevel] = useState<GameLevel>('standard');
  const [pack, setPack] = useState<GamePack>('all');
  const rotationKey = `${kind}:${childId}`;
  useEffect(() => {
    void loadRotation(rotationKey).then(setRotation);
  }, [rotationKey]);
  const seed = seedFrom(`${kind}:${childId}:${ageBand}:${family?.previewDate ?? localIso()}:${round}:${rotation}:${level}:${pack}`);
  const deckOptions: DeckOptions = {
    level,
    pack,
    setLevel,
    setPack,
    onNewDeck: () => void bumpRotation(rotationKey).then(setRotation),
    month: Number((family?.previewDate ?? localIso()).slice(5, 7)),
  };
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
  if (kind === 'memory') return <Memory key={seed} rng={rng} age={ageBand} options={deckOptions} />;
  if (kind === 'order' || kind === 'bible') return <Order key={seed} rng={rng} age={ageBand} title={kind === 'bible' ? 'Bible quiz' : 'Bible story order'} options={deckOptions} />;
  if (kind === 'match') return <Match key={seed} rng={rng} age={ageBand} options={deckOptions} />;
  if (kind === 'puzzle') return <FaithPuzzle key={seed} rng={rng} onNext={() => setRound(round + 1)} />;
  if (kind === 'colouring') {
    if (ageBand === '12-14' || ageBand === '15-18') {
      return (
        <Screen back title="Colouring">
          <EmptyState title="Not this age’s game" body="Colouring is for ages 2–4 and 5–7. Open citation practice, Mass prep, or a virtue scenario." />
        </Screen>
      );
    }
    return <Colouring age={ageBand} />;
  }
  if (kind === 'citation') return <Citation key={seed} rng={rng} age={ageBand} onNext={() => setRound(round + 1)} />;
  if (kind === 'mass-prep') return <MassPrep key={seed} rng={rng} age={ageBand} />;
  if (kind === 'journal') return <Journal age={ageBand} />;
  if (kind === 'reflection') return <Reflection key={seed} rng={rng} age={ageBand} onNext={() => setRound(round + 1)} />;
  if (kind === 'calendar' || kind === 'symbols') return <QuestionGame key={seed} rng={rng} theme={kind === 'calendar' ? 'liturgical' : 'symbol'} age={ageBand} />;
  if (kind === 'virtue') {
    const date = family?.previewDate ?? localIso();
    const plan = buildDayPlan(date, ageBand, planSource(resolveCycle(family ? familyYear(family) : 'auto', date)));
    const lesson = plan.virtueLesson ?? virtueLessons.find((item) => item.ageGroup === ageBand && item.weekNumber === 1);
    const title = lesson?.title || plan.virtue?.title || 'this week’s virtue';
    return <VirtuePlay age={ageBand} virtueTitle={title} onDone={() => family?.previewDate && markTask(family.previewDate, 'virtue')} />;
  }
  return (
    <Screen back title="Game">
      <EmptyState title="Unknown game" body="Choose a game from the Games tab." />
    </Screen>
  );
}

type DeckOptions = {
  level: GameLevel;
  pack: GamePack;
  setLevel: (level: GameLevel) => void;
  setPack: (pack: GamePack) => void;
  onNewDeck: () => void;
  month: number;
};

/** Calm choices: size of the board and which saints. No timers, scores or streaks. */
function DeckBar({ options, packs }: { options: DeckOptions; packs: boolean }) {
  return (
    <View style={{ gap: 8 }}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {GAME_LEVELS.map((level) => (
          <Chip key={level} label={LEVEL_LABELS[level]} selected={options.level === level} onPress={() => options.setLevel(level)} />
        ))}
      </View>
      {packs ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {GAME_PACKS.map((pack) => (
            <Chip key={pack} label={PACK_LABELS[pack]} selected={options.pack === pack} onPress={() => options.setPack(pack)} />
          ))}
        </View>
      ) : null}
    </View>
  );
}

function Who({ rng, age, onNext }: { rng: () => number; age: AgeBand; onNext: () => void }) {
  const round = useMemo(() => whoAmIRound(saints, age, rng), [rng, age]);
  const [shown, setShown] = useState(1);
  const [result, setResult] = useState<string | null>(null);
  if (!round) return <EmptyState title="Not enough roster clues" body="The saints roster did not yield a round." />;
  return (
    <Screen back title="Who am I?" kicker="Faith puzzles">
      <AppText variant="small">The clues are the feast day, the role, and who asks this saint’s prayers. They are not a made-up biography.</AppText>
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
          onPress={() => setResult(choice.id === round.saintId ? 'Yes. That is the saint.' : `The saint is ${round.name}.`)}
        />
      ))}
      {result ? <AppText>{result}</AppText> : null}
      {result ? <Button label="Another saint" onPress={onNext} /> : null}
    </Screen>
  );
}

function Memory({ rng, age, options }: { rng: () => number; age: AgeBand; options: DeckOptions }) {
  const pairs = memoryPairs(age, options.level);
  const deck = useMemo(() => memoryDeck(packSaints(saints, options.pack, options.month, pairs), pairs, rng), [rng, pairs, options.pack, options.month]);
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
      <AppText variant="small">Turn two cards. Match a saint’s name with a care they are known for.</AppText>
      <DeckBar options={options} packs />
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
      <Button label="New deck" tone="secondary" onPress={options.onNewDeck} />
    </Screen>
  );
}

function Order({ rng, age, title = 'Bible story order', options }: { rng: () => number; age: AgeBand; title?: string; options: DeckOptions }) {
  const count = orderCount(age, options.level);
  const stories = bibleStories.filter((story) => story.kind === 'bible-story' && story.ageGroup === age);
  const round = useMemo(() => orderRound(stories, count, rng), [stories, count, rng]);
  const [items, setItems] = useState(round?.items ?? []);
  const [message, setMessage] = useState<string | null>(null);
  if (!round) {
    return (
      <Screen back title={title}>
        <EmptyState title="Not enough stories" body="This age does not have enough stories in a row yet." />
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
    <Screen back title={title} kicker="From the Bible stories">
      <AppText>{round.prompt}</AppText>
      <DeckBar options={options} packs={false} />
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
              ? 'Yes. That is the order these stories are told.'
              : 'Not yet. Move them until the earliest story is first.',
          )
        }
      />
      {message ? <AppText>{message}</AppText> : null}
      <Button label="New stories" tone="secondary" onPress={options.onNewDeck} />
    </Screen>
  );
}

function Match({ rng, age, options }: { rng: () => number; age: AgeBand; options: DeckOptions }) {
  const count = matchCount(age, options.level);
  const pairs = useMemo(() => matchRound(packSaints(saints, options.pack, options.month, count), count, rng), [rng, count, options.pack, options.month]);
  const patrons = useMemo(() => shuffle(pairs.map((pair) => pair.patronage), rng), [pairs, rng]);
  const [left, setLeft] = useState<string | null>(null);
  const [done, setDone] = useState<string[]>([]);
  const [note, setNote] = useState<string | null>(null);
  const choosePatron = (patronage: string) => {
    if (!left) return;
    const pair = pairs.find((item) => item.id === left);
    if (pair && pair.patronage === patronage) {
      setDone((current) => [...current, left]);
      setNote(`Yes. People ask ${pair.name}’s prayers for ${patronage}.`);
    } else setNote('Not this time. Try the care listed for that saint.');
    setLeft(null);
  };
  return (
    <Screen back title="Saints Match" kicker="Names and patronage">
      <Image source={art.saints} accessibilityLabel="Saints matching cards" style={{ width: '100%', height: 150, borderRadius: 22 }} resizeMode="cover" />
      <AppText>Tap a saint, then the care they are known for.</AppText>
      <DeckBar options={options} packs />
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <View style={{ flex: 1, gap: 8 }}>
          {pairs.map((pair) => {
            const matched = done.includes(pair.id);
            const selected = left === pair.id;
            return (
              <Pressable
                key={pair.id}
                accessibilityRole="button"
                accessibilityLabel={pair.name}
                disabled={matched}
                onPress={() => setLeft(pair.id)}
                style={{
                  minHeight: 64,
                  borderRadius: 16,
                  padding: 10,
                  justifyContent: 'center',
                  backgroundColor: matched ? '#E3EBE3' : selected ? tiles.games : colors.surface,
                  borderWidth: 1,
                  borderColor: selected ? tiles.games : colors.line,
                }}
              >
                <AppText color={selected && !matched ? '#ffffff' : colors.ink} style={{ textAlign: 'center' }}>
                  {pair.name}
                </AppText>
              </Pressable>
            );
          })}
        </View>
        <View style={{ flex: 1, gap: 8 }}>
          {patrons.map((patronage, index) => (
            <Pressable
              key={`${patronage}-${index}`}
              accessibilityRole="button"
              accessibilityLabel={patronage}
              onPress={() => choosePatron(patronage)}
              style={{
                minHeight: 64,
                borderRadius: 16,
                padding: 10,
                justifyContent: 'center',
                backgroundColor: tiles.saint,
              }}
            >
              <AppText color="#ffffff" style={{ textAlign: 'center' }}>
                {patronage}
              </AppText>
            </Pressable>
          ))}
        </View>
      </View>
      {note ? <AppText>{note}</AppText> : null}
      {done.length === pairs.length && pairs.length > 0 ? <AppText variant="heading">Every pair is found.</AppText> : null}
    </Screen>
  );
}

function FaithPuzzle({ rng, onNext }: { rng: () => number; onNext: () => void }) {
  const puzzle = useMemo(() => namePuzzle(saints, rng), [rng]);
  const [value, setValue] = useState('');
  const [note, setNote] = useState<string | null>(null);
  const [hint, setHint] = useState(false);
  if (!puzzle) {
    return (
      <Screen back title="Faith puzzle">
        <EmptyState title="No name to unscramble" body="The calendar did not yield a name for this round." />
      </Screen>
    );
  }
  const solved = note === 'Yes. That is the name.';
  return (
    <Screen back title="Faith puzzle" kicker="A name from the calendar">
      <Image source={art.puzzle} accessibilityLabel="Puzzle pieces" style={{ width: '100%', height: 160, borderRadius: 22 }} resizeMode="cover" />
      <AppText variant="heading">{puzzle.prompt.replace(/^Unscramble this saint’s name:\s*/i, '')}</AppText>
      <AppText variant="small">Unscramble the letters. The name is one word from the calendar of the saints.</AppText>
      <Field label="Your letters" value={value} onChangeText={setValue} placeholder="Type the name" />
      <Button
        label="Check"
        onPress={() => setNote(value.trim().toUpperCase() === puzzle.answer ? 'Yes. That is the name.' : 'Not yet. Look at the letters again.')}
      />
      <Button label="Show a clue" tone="secondary" onPress={() => setHint(true)} />
      {hint ? <AppText>{puzzle.hint}</AppText> : null}
      {note ? <AppText>{note}</AppText> : null}
      {solved ? <Button label="Another name" onPress={onNext} /> : null}
    </Screen>
  );
}


function Colouring({ age }: { age: string }) {
  void age;
  return <Redirect href="/quiet-pages" />;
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

function Citation({ rng, age, onNext }: { rng: () => number; age: AgeBand; onNext: () => void }) {
  const round = useMemo(() => citationRound(quizzes.filter((quiz) => quiz.ageGroup === age), rng), [age, rng]);
  const [note, setNote] = useState<string | null>(null);
  if (!round) {
    return (
      <Screen back title="Citation quiz">
        <EmptyState title="Not enough citations" body="This age does not have enough scripture references on its quizzes yet." />
      </Screen>
    );
  }
  return (
    <Screen back title="Citation quiz" kicker="The verse stays in the Bible">
      <AppText variant="heading">{round.prompt}</AppText>
      {round.choices.map((choice) => (
        <Button
          key={choice}
          label={choice}
          tone="secondary"
          onPress={() => setNote(choice === round.answer ? 'Yes. That is the citation on the quiz.' : `The library cites ${round.answer}.`)}
        />
      ))}
      {note ? <AppText>{note}</AppText> : null}
      {note ? <Button label="Another theme" onPress={onNext} /> : null}
    </Screen>
  );
}

function MassPrep({ rng, age }: { rng: () => number; age: AgeBand }) {
  const { family } = useFamily();
  const date = family?.previewDate ?? localIso();
  const plan = buildDayPlan(date, age, planSource(resolveCycle(family ? familyYear(family) : 'auto', date)));
  const gospel = plan.mass?.scriptureRefs?.[2] || plan.sunday?.readings?.gospel || '';
  const [items, setItems] = useState(() => shuffle([...MASS_PARTS], rng));
  const [message, setMessage] = useState<string | null>(null);
  const [pickedGospel, setPickedGospel] = useState<string | null>(null);
  const move = (index: number, delta: number) => {
    const next = [...items];
    const target = index + delta;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    setItems(next);
  };
  const refs = (plan.mass?.scriptureRefs ?? []).filter(Boolean);
  return (
    <Screen back title="Mass prep" kicker="The shape of the Mass">
      <AppText>Put the four principal parts in the order the Roman Rite keeps them.</AppText>
      {items.map((item, index) => (
        <Card key={item}>
          <AppText variant="heading">
            {index + 1}. {item}
          </AppText>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Button label="Up" tone="secondary" onPress={() => move(index, -1)} />
            <Button label="Down" tone="secondary" onPress={() => move(index, 1)} />
          </View>
        </Card>
      ))}
      <Button
        label="Check the order"
        onPress={() => setMessage(massOrderIsCorrect(items) ? 'Yes. That is the order.' : 'Not yet. The Word comes before the Eucharist.')}
      />
      {message ? <AppText>{message}</AppText> : null}
      {gospel && refs.length > 1 ? (
        <Card>
          <AppText variant="heading">Which citation is the Gospel this Sunday? The text is not here.</AppText>
          {refs.map((ref) => (
            <Button
              key={ref}
              label={ref}
              tone="secondary"
              onPress={() => setPickedGospel(ref === gospel ? 'Yes. That is the Gospel citation.' : `The Gospel citation is ${gospel}.`)}
            />
          ))}
          {pickedGospel ? <AppText>{pickedGospel}</AppText> : null}
        </Card>
      ) : (
        <AppText variant="small">Open a Sunday in the library to practise the Gospel citation for that Mass.</AppText>
      )}
    </Screen>
  );
}

function Journal({ age }: { age: AgeBand }) {
  const { family, markProgress } = useFamily();
  const date = family?.previewDate ?? localIso();
  const plan = buildDayPlan(date, age, planSource(resolveCycle(family ? familyYear(family) : 'auto', date)));
  const virtue = plan.virtue?.title || 'this week’s virtue';
  const [line, setLine] = useState('');
  const [kept, setKept] = useState(false);
  const prompts =
    age === '15-18'
      ? [
          `Where does ${virtue} ask something of work, study, or friendship?`,
          'What will you not post about this?',
          'What question would you take to a priest?',
        ]
      : [`Where is ${virtue} costly this week?`, 'What private act will you choose?', 'What will you not announce?'];
  return (
    <Screen back title="Prayer journal" kicker="Kept on this device">
      {prompts.map((prompt) => (
        <Card key={prompt}>
          <AppText>{prompt}</AppText>
        </Card>
      ))}
      <Field label="One honest line" value={line} onChangeText={setLine} placeholder="Write it here" />
      <Button
        label={kept ? 'Kept' : 'Keep this line'}
        onPress={() => {
          if (!line.trim()) return;
          markProgress('journal', `${date}:${virtue}`, 'completed');
          setKept(true);
        }}
      />
      {kept ? <AppText variant="small">Saved with your progress on this device. It is not sent anywhere.</AppText> : null}
    </Screen>
  );
}

function Reflection({ rng, age, onNext }: { rng: () => number; age: AgeBand; onNext: () => void }) {
  const card = useMemo(() => {
    const pool = discussions.filter((item) => item.ageGroup === age);
    if (!pool.length) return null;
    return pool[Math.floor(rng() * pool.length)] ?? null;
  }, [age, rng]);
  const questions = card ? extractQuestions(card.body) : [];
  const [index, setIndex] = useState(0);
  if (!card) {
    return (
      <Screen back title="Reflection">
        <EmptyState title="No discussion for this age" body="The discussion library has no card for this band." />
      </Screen>
    );
  }
  const question = questions[index] ?? card.title.replace(/^Family Discussion:\s*/i, '');
  const coaching =
    age === '2-4'
      ? 'One question. A parent answers with the child. Stop when they wander.'
      : age === '5-7'
        ? 'Let the child answer in one sentence. You hold the rest.'
        : age === '8-11'
          ? 'Five minutes. One question, then the citation if you have a Bible.'
          : age === '12-14'
            ? 'Talk it through. There is no score, and no need to perform the answer.'
            : 'Say what you think. Then open the Catechism number on the card if you want a source.';
  return (
    <Screen back title={card.title.replace(/^Family Discussion:\s*/i, '')} kicker={`${index + 1} of ${Math.max(questions.length, 1)}`}>
      <Card>
        <AppText variant="heading">{question}</AppText>
      </Card>
      <AppText variant="small">{coaching}</AppText>
      {questions.length > 1 ? (
        <Button
          label={index + 1 < questions.length ? 'Next question' : 'Another card'}
          onPress={() => {
            if (index + 1 < questions.length) setIndex(index + 1);
            else onNext();
          }}
        />
      ) : (
        <Button label="Another card" onPress={onNext} />
      )}
    </Screen>
  );
}

function VirtuePlay({ age, virtueTitle, onDone }: { age: AgeBand; virtueTitle: string; onDone: () => void }) {
  const scene = virtueScene(age, virtueTitle);
  const [note, setNote] = useState<string | null>(null);
  return (
    <Screen back title="Virtue scenario" kicker={virtueTitle}>
      <AppText variant="heading">{scene.prompt}</AppText>
      {scene.choices.map((choice) => (
        <Button
          key={choice.label}
          label={choice.label}
          tone="secondary"
          onPress={() => setNote(choice.fit ? scene.note : 'That may be understandable. The virtue points another way.')}
        />
      ))}
      {note ? <AppText>{note}</AppText> : null}
      {note ? <Button label="We practised this" onPress={onDone} /> : null}
    </Screen>
  );
}
