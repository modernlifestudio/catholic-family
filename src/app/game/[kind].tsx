import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';
import { AppText, Banner, Button, Card, Chip, EmptyState, Field, PremiumPanel, Screen } from '../../components/ui';
import { ListenButton } from '../../components/Listen';
import { formatLong } from '../../logic/dates';
import { isYoungBand, journalFor, placedInOrder, tapToPlace } from '../../logic/uxWave1';
import { useJournal } from '../../state/journalStore';
import { useTheme } from '../../theme/ThemeContext';
import { radius, touch } from '../../theme/tokens';
import { GAME_LEVELS, GAME_PACKS, LEVEL_LABELS, PACK_LABELS, matchCount, memoryPairs, orderCount, packSaints, type GameLevel, type GamePack } from '../../logic/gameDecks';
import { bumpRotation, loadRotation } from '../../state/gameRotation';
import { bibleStories, discussions, planSource, quizzes, resolveCycle, saints, virtueLessons } from '../../content/catalog';
import {
  MASS_PARTS,
  MASS_STEPS,
  massStepCount,
  massStepRound,
  massStepsInOrder,
  type MassStep,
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
import { ToddlerMatch, ToddlerStoryOrder, ToddlerWho } from '../../components/ToddlerGames';
import { TODDLER_SAINT_PAIRS, TODDLER_STORIES, isToddler, type ToddlerCard, type ToddlerPair } from '../../logic/toddler';
import { SAINT_SYMBOLS, TEEN_VIRTUE_SCENES, TODDLER_WHO, pickFresh, pictureMatchPairs, recentCap, storyOrderPool, virtueTag, type TeenScene } from '../../logic/kidGames';
import { useRecentRounds } from '../../state/recentRounds';
import type { Saint } from '../../content/types';

function pictureDeck(pairs: ToddlerPair[], rng: () => number): ToddlerCard[] {
  return shuffle(
    pairs.flatMap((p) => [
      { key: p.id + ':saint', pairId: p.id, side: 'saint' as const, picture: '😇', label: p.saint },
      { key: p.id + ':picture', pairId: p.id, side: 'picture' as const, picture: p.picture, label: p.word },
    ]),
    rng,
  );
}

const WHY = Object.fromEntries(SAINT_SYMBOLS.map((s) => [s.id, s.why]));

export default function GameScreen() {
  const { kind } = useLocalSearchParams<{ kind: string }>();
  const { ageBand, childId, isPremium, family, recordTask } = useFamily();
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
  // Build 20: every game remembers the rounds this child played recently and starts with fresh ones.
  const fresh = useRecentRounds(`${kind}:${childId}:${ageBand}`);
  const lesson = useMemo(() => {
    if (kind !== 'virtue') return '';
    const date = family?.previewDate ?? localIso();
    const plan = buildDayPlan(date, ageBand, planSource(resolveCycle(family ? familyYear(family) : 'auto', date)));
    const found = plan.virtueLesson ?? virtueLessons.find((item) => item.ageGroup === ageBand && item.weekNumber === 1);
    return found?.title || plan.virtue?.title || 'this week’s virtue';
  }, [kind, ageBand, family]);
  const pick = useMemo(() => {
    if (!fresh.ready) return null;
    const r = mulberry32(seed ^ 0x9e3779b9);
    const recent = fresh.recent;
    const toddler = isToddler(ageBand);
    if (toddler && (kind === 'match' || kind === 'memory')) {
      const pairs = pickFresh(TODDLER_SAINT_PAIRS, (p) => p.id, recent, 2, r);
      return { ids: pairs.map((p) => p.id), cap: recentCap(TODDLER_SAINT_PAIRS.length, 2), deck: pictureDeck(pairs, r) };
    }
    if (ageBand === '5-7' && kind === 'match') {
      const n = pictureMatchPairs(level);
      const pairs = pickFresh(TODDLER_SAINT_PAIRS, (p) => p.id, recent, n, r);
      return { ids: pairs.map((p) => p.id), cap: recentCap(TODDLER_SAINT_PAIRS.length, n), deck: pictureDeck(pairs, r) };
    }
    if (toddler && (kind === 'order' || kind === 'bible')) {
      const [story] = pickFresh(TODDLER_STORIES, (p) => p.id, recent, 1, r);
      return { ids: [story.id], cap: recentCap(TODDLER_STORIES.length, 1), story };
    }
    const puzzles = storyOrderPool(ageBand);
    if (puzzles && (kind === 'order' || kind === 'bible')) {
      const [story] = pickFresh(puzzles, (p) => p.id, recent, 1, r);
      return { ids: [story.id], cap: recentCap(puzzles.length, 1), story };
    }
    if (toddler && kind === 'who-am-i') {
      const [card] = pickFresh(TODDLER_WHO, (p) => p.id, recent, 1, r);
      return { ids: [card.id], cap: recentCap(TODDLER_WHO.length, 1), card };
    }
    if (kind === 'who-am-i') {
      const pool = saints.filter((item) => !recent.includes(item.id));
      return { ids: [] as string[], cap: recentCap(saints.length, 1), saints: pool.length >= 8 ? pool : saints };
    }
    if (kind === 'virtue' && (ageBand === '12-14' || ageBand === '15-18')) {
      const tag = virtueTag(lesson);
      const [scene] = pickFresh(TEEN_VIRTUE_SCENES, (p) => p.id, recent, 1, r, (p) => p.virtue === tag);
      return { ids: [scene.id], cap: recentCap(TEEN_VIRTUE_SCENES.length, 1), scene };
    }
    if (kind === 'reflection') {
      const pool = discussions.filter((item) => item.ageGroup === ageBand);
      const [card] = pickFresh(pool, (p) => p.id, recent, 1, r);
      return card ? { ids: [card.id], cap: recentCap(pool.length, 1), discussion: card } : null;
    }
    return { ids: [] as string[], cap: 1 };
    // Chosen once per round: remembering this round must not reshuffle the board on screen.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seed, fresh.ready, kind, ageBand, lesson]);
  useEffect(() => {
    if (pick && pick.ids.length) fresh.remember(pick.ids, pick.cap);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pick]);
  const again = () => setRound(round + 1);

  if (!kind) return null;
  if (kind !== 'colouring' && gameLocked(kind, isPremium, ageBand)) {
    return (
      <Screen back title="Game">
        <PremiumPanel what="This game" />
      </Screen>
    );
  }

  if (!pick) return <Screen back title="Game"><AppText variant="small">Shuffling a fresh round…</AppText></Screen>;
  // Build 18/20: ages 2–4 (and Saint Match for 5–7) get big picture games, drawn fresh from bigger pools.
  if ('deck' in pick && pick.deck) return <ToddlerMatch key={seed} deck={pick.deck} why={WHY} kicker={isToddler(ageBand) ? 'Ages 2–4 · no timer' : 'Ages 5–7 · saints and their symbols'} onAgain={again} />;
  if ('story' in pick && pick.story) return <ToddlerStoryOrder key={seed} story={pick.story} rng={rng} kicker={isToddler(ageBand) ? 'Ages 2–4 · tap in order' : 'Ages ' + ageBand.replace('-', '–') + ' · tap in order'} onAgain={again} />;
  if ('card' in pick && pick.card) return <ToddlerWho key={seed} card={pick.card} rng={rng} onAgain={again} />;
  if (kind === 'who-am-i') return <Who key={seed} rng={rng} age={ageBand} pool={'saints' in pick && pick.saints ? pick.saints : saints} onShown={(id) => fresh.remember([id], recentCap(saints.length, 1))} onNext={again} />;
  if (kind === 'memory') return <Memory key={seed} rng={rng} age={ageBand} options={deckOptions} />;
  if (kind === 'order' || kind === 'bible') return <Order key={seed} rng={rng} age={ageBand} title="Story order" options={deckOptions} />;
  if (kind === 'match') return <Match key={seed} rng={rng} age={ageBand} options={deckOptions} />;
  if (kind === 'puzzle') return <FaithPuzzle key={seed} rng={rng} onNext={() => setRound(round + 1)} />;
  if (kind === 'colouring') {
    if (ageBand === '12-14' || ageBand === '15-18') {
      return (
        <Screen back title="Colouring">
          <EmptyState title="Not this age’s game" body="Quiet Pages colouring is for ages 2–4, 5–7 and 8–11. Open citation practice, Mass prep, or a virtue scenario." />
        </Screen>
      );
    }
    return <Colouring age={ageBand} />;
  }
  if (kind === 'citation') return <Citation key={seed} rng={rng} age={ageBand} onNext={() => setRound(round + 1)} />;
  if (kind === 'mass-prep') return <MassPrep key={seed} rng={rng} age={ageBand} />;
  if (kind === 'journal') return <Journal age={ageBand} />;
  if (kind === 'reflection') return <Reflection key={seed} rng={rng} age={ageBand} card={'discussion' in pick ? pick.discussion : undefined} onNext={again} />;
  if (kind === 'calendar' || kind === 'symbols') return <QuestionGame key={seed} rng={rng} theme={kind === 'calendar' ? 'liturgical' : 'symbol'} age={ageBand} onNext={() => setRound(round + 1)} />;
  if (kind === 'virtue') {
    return <VirtuePlay key={seed} age={ageBand} virtueTitle={lesson} scene={'scene' in pick ? pick.scene : undefined} onDone={() => recordTask('virtue')} onNext={again} />;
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


/** One card in an ordering game: number, title, and two quiet arrow controls. No boxy button rows. */
function OrderRow({ index, title, detail, onUp, onDown, settled }: { index: number; title: string; detail?: string; onUp: () => void; onDown: () => void; settled?: boolean }) {
  const { palette } = useTheme();
  const arrow = (label: string, glyph: string, onPress: () => void) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label + ': ' + title}
      onPress={onPress}
      hitSlop={8}
      style={{ width: touch.min, height: touch.min, borderRadius: touch.min / 2, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: palette.line, backgroundColor: palette.surface }}
    >
      <AppText color={palette.ink}>{glyph}</AppText>
    </Pressable>
  );
  return (
    <Card>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <View style={{ width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: palette.accent }}>
          <AppText color={palette.accent}>{String(index + 1)}</AppText>
        </View>
        <View style={{ flex: 1, gap: 4 }}>
          <AppText variant="heading">{title}</AppText>
          {detail ? <AppText variant="small">{detail}</AppText> : null}
        </View>
        {settled ? null : (
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {arrow('Move up', '↑', onUp)}
            {arrow('Move down', '↓', onDown)}
          </View>
        )}
      </View>
    </Card>
  );
}

/** Calm choices: size of the board and which saints. No timers, scores or streaks. */
function DeckBar({ options, packs, age }: { options: DeckOptions; packs: boolean; age?: AgeBand }) {
  return (
    <View style={{ gap: 8 }}>
      {age ? <AppText variant="small">{`Sized for ages ${age.replace('-', '–')}. Gentle, Standard or Stretch only changes how many cards there are.`}</AppText> : null}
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

function Who({ rng, age, pool, onShown, onNext }: { rng: () => number; age: AgeBand; pool: Saint[]; onShown: (id: string) => void; onNext: () => void }) {
  const [round] = useState(() => whoAmIRound(pool, age, rng));
  useEffect(() => {
    if (round) onShown(round.saintId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [shown, setShown] = useState(1);
  const [result, setResult] = useState<string | null>(null);
  if (!round) return <EmptyState title="No saint for this round" body="Try another round in a moment." />;
  return (
    <Screen back title="Who am I?" kicker="Faith puzzles">
      <AppText variant="small">Each clue tells you a little more: the saint’s feast day, who they were, and what people ask their help with.</AppText>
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
  const { palette } = useTheme();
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
      <DeckBar age={age} options={options} packs />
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
                backgroundColor: open ? palette.surface : palette.ink,
                alignItems: 'center',
                justifyContent: 'center',
                padding: 8,
                borderWidth: 1,
                borderColor: palette.line,
              }}
            >
              <AppText color={open ? palette.ink : palette.gold} style={{ textAlign: 'center', fontSize: open ? undefined : 20 }}>
                {open ? card.face : '✝'}
              </AppText>
            </Pressable>
          );
        })}
      </View>
      {won ? <AppText variant="heading">All pairs found. Ask one of these saints to pray for your family today.</AppText> : null}
      <Button label="New deck" tone="secondary" onPress={options.onNewDeck} />
    </Screen>
  );
}

function Order({ rng, age, title = 'Story order', options }: { rng: () => number; age: AgeBand; title?: string; options: DeckOptions }) {
  const { palette } = useTheme();
  const count = orderCount(age, options.level);
  const stories = bibleStories.filter((story) => story.kind === 'bible-story' && story.ageGroup === age);
  const round = useMemo(() => orderRound(stories, count, rng), [stories, count, rng]);
  const [items, setItems] = useState(round?.items ?? []);
  const [picked, setPicked] = useState<string[]>([]);
  const [message, setMessage] = useState<string | null>(null);
  if (!round) {
    return (
      <Screen back title={title}>
        <EmptyState title="Not enough stories" body="This age does not have enough stories in a row yet." />
      </Screen>
    );
  }
  const young = isYoungBand(age);
  const correct = [...round.items].sort((a, b) => (a.weekNumber ?? 0) - (b.weekNumber ?? 0)).map((item) => item.id);
  const titleOf = (id: string) => round.items.find((item) => item.id === id)?.title ?? '';
  const move = (index: number, delta: number) => {
    const next = [...items];
    const target = index + delta;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    setItems(next);
  };
  if (young) {
    const left = round.items.filter((item) => !picked.includes(item.id));
    const done = picked.length === correct.length;
    const right = done && placedInOrder(picked, correct);
    return (
      <Screen back title={title} kicker="Which story comes first?">
        <AppText variant="heading">Tap the stories in order, first to last.</AppText>
        <ListenButton text={'Tap the stories in order. ' + round.items.map((item) => item.title).join('. ')} label="Listen" />
        <DeckBar options={options} packs={false} />
        <View style={{ gap: 10 }}>
          {correct.map((_, index) => {
            const id = picked[index];
            return (
              <Pressable
                key={'slot-' + index}
                accessibilityRole="button"
                accessibilityLabel={id ? 'Place ' + (index + 1) + ': ' + titleOf(id) + '. Tap to take it back.' : 'Empty place ' + (index + 1)}
                disabled={!id}
                onPress={() => { if (id) { setPicked(tapToPlace(picked, id)); setMessage(null); } }}
                style={{ minHeight: touch.kid, borderRadius: radius.md, borderWidth: 1, borderStyle: id ? 'solid' : 'dashed', borderColor: id ? palette.accent : palette.line, backgroundColor: id ? palette.goldSoft : palette.surface, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14 }}
              >
                <AppText variant="heading" color={palette.gold}>{String(index + 1)}</AppText>
                <AppText variant="heading" color={palette.ink} style={{ flex: 1 }}>{id ? titleOf(id) : ' '}</AppText>
              </Pressable>
            );
          })}
        </View>
        {left.length > 0 ? <AppText variant="label">Stories to place</AppText> : null}
        {left.map((item) => (
          <Pressable
            key={item.id}
            accessibilityRole="button"
            accessibilityLabel={'Place ' + item.title + ' next'}
            onPress={() => { setPicked(tapToPlace(picked, item.id)); setMessage(null); }}
            style={({ pressed }) => ({ minHeight: touch.toddler, borderRadius: radius.md, borderWidth: 1, borderColor: palette.line, backgroundColor: palette.surface, justifyContent: 'center', paddingHorizontal: 16, opacity: pressed ? 0.85 : 1 })}
          >
            <AppText variant="heading" color={palette.ink}>{item.title}</AppText>
          </Pressable>
        ))}
        {done ? (
          <Banner tone={right ? 'sage' : 'gold'} text={right ? 'Yes! That is the order these stories come in the year.' : 'Nearly. Tap a story to take it back and try again.'} />
        ) : null}
        <Button label="New stories" tone="secondary" onPress={() => { setPicked([]); options.onNewDeck(); }} />
      </Screen>
    );
  }
  return (
    <Screen back title={title} kicker="From the Bible stories">
      <AppText>{round.prompt}</AppText>
      <DeckBar age={age} options={options} packs={false} />
      {items.map((item, index) => (
        <OrderRow key={item.id} index={index} title={item.title} onUp={() => move(index, -1)} onDown={() => move(index, 1)} />
      ))}
      <Button
        label="Check order"
        onPress={() =>
          setMessage(
            orderIsCorrect(items)
              ? 'Yes. That is the order these stories come in the year.'
              : 'Not yet. Move them until the earliest story is first.',
          )
        }
      />
      {message ? <Banner tone={orderIsCorrect(items) ? 'sage' : 'gold'} text={message} /> : null}
      <Button label="New stories" tone="secondary" onPress={options.onNewDeck} />
    </Screen>
  );
}

function Match({ rng, age, options }: { rng: () => number; age: AgeBand; options: DeckOptions }) {
  const { palette } = useTheme();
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
      <AppText>Tap a saint, then the care they are known for.</AppText>
      <DeckBar age={age} options={options} packs />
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
                  backgroundColor: matched ? palette.successSoft : selected ? palette.selectedBg : palette.surface,
                  borderWidth: 1,
                  borderColor: matched ? palette.success : selected ? palette.selectedBg : palette.line,
                }}
              >
                <AppText color={matched ? palette.successInk : selected ? palette.selectedInk : palette.ink} style={{ textAlign: 'center' }}>{matched ? '✓ ' : ''}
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
                backgroundColor: palette.surface,
                borderWidth: 1,
                borderColor: palette.accent,
              }}
            >
              <AppText color={palette.ink} style={{ textAlign: 'center' }}>
                {patronage}
              </AppText>
            </Pressable>
          ))}
        </View>
      </View>
      {note ? <AppText>{note}</AppText> : null}
      {done.length === pairs.length && pairs.length > 0 ? <AppText variant="heading">Every pair is found.</AppText> : null}
      <Button label="New deck" tone="secondary" onPress={options.onNewDeck} />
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

function QuestionGame({ rng, theme, age, onNext }: { rng: () => number; theme: 'liturgical' | 'symbol'; age: string; onNext: () => void }) {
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
        <AppText variant="small">{`Each set draws five fresh questions from this age’s quizzes (ages ${age.replace('-', '–')}).`}</AppText>
        <Button label="Another set" onPress={onNext} />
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
          <AppText>{picked === question.answerIndex ? `Yes. “${question.choices[question.answerIndex]}” is right.` : `Good thinking. The answer is “${question.choices[question.answerIndex]}”.`}</AppText>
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
    <Screen back title="Citation quiz" kicker="Where does it come from?">
      <AppText variant="heading">{round.prompt}</AppText>
      {round.choices.map((choice) => (
        <Button
          key={choice}
          label={choice}
          tone="secondary"
          onPress={() => setNote(choice === round.answer ? 'Yes, well found.' : `Good try. It comes from ${round.answer}.`)}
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
  const count = massStepCount(age);
  const [stepRound, setStepRound] = useState<number | null>(null);
  const [steps, setSteps] = useState<MassStep[]>([]);
  const [stepsDone, setStepsDone] = useState(false);
  const [stepMessage, setStepMessage] = useState<string | null>(null);
  const startFor = (round: number) => (round * count) % (MASS_STEPS.length - count + 1);
  const openSteps = (round: number) => {
    setStepRound(round);
    setSteps(massStepRound(age, rng, startFor(round)));
    setStepsDone(false);
    setStepMessage(null);
  };
  const swap = <T,>(list: T[], index: number, delta: number): T[] | null => {
    const target = index + delta;
    if (target < 0 || target >= list.length) return null;
    const next = [...list];
    [next[index], next[target]] = [next[target], next[index]];
    return next;
  };
  const move = (index: number, delta: number) => {
    const next = swap(items, index, delta);
    if (next) setItems(next);
  };
  const moveStep = (index: number, delta: number) => {
    const next = swap(steps, index, delta);
    if (next) setSteps(next);
  };
  const refs = (plan.mass?.scriptureRefs ?? []).filter(Boolean);
  const ordered = [...steps].sort((a, b) => MASS_STEPS.indexOf(a) - MASS_STEPS.indexOf(b));
  return (
    <Screen back title="Mass prep" kicker="The shape of the Mass">
      <AppText>Put the four principal parts in the order the Roman Rite keeps them.</AppText>
      {items.map((item, index) => (
        <OrderRow key={item} index={index} title={item} onUp={() => move(index, -1)} onDown={() => move(index, 1)} />
      ))}
      <Button
        label="Check the order"
        onPress={() => setMessage(massOrderIsCorrect(items) ? 'Yes. That is the order.' : 'Not yet. The Word comes before the Eucharist.')}
      />
      {message ? <AppText>{message}</AppText> : null}
      <Card>
        <AppText variant="heading">Step by step</AppText>
        <AppText variant="small">
          {MASS_STEPS.length} moments of the Mass, a few at a time. Each round picks up where the last one ended, so you walk through the whole Mass.
        </AppText>
        {stepRound === null ? <Button label="Begin step by step" onPress={() => openSteps(0)} /> : null}
      </Card>
      {stepRound !== null ? (
        <>
          <AppText variant="small">From {ordered[0]?.part}{ordered[ordered.length - 1]?.part !== ordered[0]?.part ? ' into ' + ordered[ordered.length - 1]?.part : ''}. Put these in order.</AppText>
          {steps.map((step, index) => (
            <OrderRow
              key={step.step}
              index={index}
              title={step.step}
              detail={stepsDone ? step.what : undefined}
              settled={stepsDone}
              onUp={() => moveStep(index, -1)}
              onDown={() => moveStep(index, 1)}
            />
          ))}
          {!stepsDone ? (
            <Button
              label="Check these steps"
              onPress={() => {
                if (massStepsInOrder(steps)) {
                  setStepsDone(true);
                  setStepMessage('Yes. Here is what happens at each moment.');
                } else {
                  setStepMessage('Not quite. Think about what has to come first. ' + ordered[0].step + ' starts this run.');
                }
              }}
            />
          ) : (
            <Button label="Next steps of the Mass" tone="secondary" onPress={() => openSteps(stepRound + 1)} />
          )}
          {stepMessage ? <AppText>{stepMessage}</AppText> : null}
        </>
      ) : null}
      {gospel && refs.length > 1 ? (
        <Card>
          <AppText variant="heading">Which of these is this Sunday’s Gospel?</AppText>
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
  const { family, markProgress, childId } = useFamily();
  const date = family?.previewDate ?? localIso();
  const plan = buildDayPlan(date, age, planSource(resolveCycle(family ? familyYear(family) : 'auto', date)));
  const virtue = plan.virtue?.title || 'this week’s virtue';
  const journal = useJournal();
  const [line, setLine] = useState('');
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState('');
  const prompts =
    age === '15-18'
      ? ['Where does ' + virtue + ' ask something of work, study, or friendship?', 'What could you do quietly, without telling anyone?', 'What question would you take to a priest?']
      : ['Where is ' + virtue + ' hard for you this week?', 'What small, hidden act will you choose?', 'Who could you pray for today?'];
  const mine = journalFor(journal.entries, childId);
  return (
    <Screen back title="Prayer journal" kicker="Kept on this device">
      {prompts.map((prompt) => (
        <Card key={prompt}>
          <AppText>{prompt}</AppText>
        </Card>
      ))}
      <Field label="One honest line" value={line} onChangeText={setLine} placeholder="Write it here" multiline />
      <Button
        label="Keep this line"
        disabled={!line.trim()}
        onPress={() => {
          if (!line.trim()) return;
          journal.add({ id: 'j-' + Date.now(), childId, date, prompt: virtue, text: line });
          markProgress('journal', date + ':' + virtue, 'completed');
          setLine('');
        }}
      />
      <AppText variant="small">Your lines stay on this device. They are never sent anywhere.</AppText>
      {mine.length > 0 ? <AppText variant="heading">Your journal</AppText> : null}
      {mine.map((entry) => (
        <Card key={entry.id}>
          <AppText variant="label">{formatLong(entry.date)} · {entry.prompt}</AppText>
          {editing === entry.id ? (
            <>
              <Field label="Edit line" value={draft} onChangeText={setDraft} multiline />
              <View style={{ flexDirection: 'row', gap: 8 }}>
                <View style={{ flex: 1 }}>
                  <Button label="Save" onPress={() => { journal.edit(entry.id, draft); setEditing(null); }} />
                </View>
                <View style={{ flex: 1 }}>
                  <Button label="Cancel" tone="secondary" onPress={() => setEditing(null)} />
                </View>
              </View>
            </>
          ) : (
            <>
              <AppText>{entry.text}</AppText>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                <View style={{ flex: 1 }}>
                  <Button label="Edit" tone="secondary" onPress={() => { setEditing(entry.id); setDraft(entry.text); }} />
                </View>
                <View style={{ flex: 1 }}>
                  <Button label="Delete" tone="ghost" onPress={() => journal.remove(entry.id)} />
                </View>
              </View>
            </>
          )}
        </Card>
      ))}
    </Screen>
  );
}

function Reflection({ rng, age, card: chosen, onNext }: { rng: () => number; age: AgeBand; card?: (typeof discussions)[number]; onNext: () => void }) {
  const card = useMemo(() => {
    if (chosen) return chosen;
    const pool = discussions.filter((item) => item.ageGroup === age);
    if (!pool.length) return null;
    return pool[Math.floor(rng() * pool.length)] ?? null;
  }, [age, rng, chosen]);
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

function VirtuePlay({ age, virtueTitle, scene: chosen, onDone, onNext }: { age: AgeBand; virtueTitle: string; scene?: TeenScene; onDone: () => void; onNext: () => void }) {
  const scene = chosen ?? virtueScene(age, virtueTitle);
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
      {note ? <Button testID="game-again" label="Another scenario" tone="secondary" onPress={onNext} /> : null}
    </Screen>
  );
}
