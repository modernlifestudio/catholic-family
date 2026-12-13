import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { AppText, Button, Screen } from './ui';
import { useTheme } from '../theme/ThemeContext';
import { CHEERS, NUDGES, STEP_NAMES, placeStep, toddlerIsMatch, type ToddlerCard } from '../logic/toddler';
import { shuffle, type Rng } from '../logic/games';
import type { PictureStep, WhoCard } from '../logic/kidGames';

function BigTile({ picture, label, onPress, state, testID }: { picture: string; label: string; onPress?: () => void; state?: 'picked' | 'done' | 'hint' | null; testID?: string }) {
  const { palette } = useTheme();
  const border = state === 'done' ? palette.success : state === 'picked' || state === 'hint' ? palette.accent : palette.line;
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      disabled={state === 'done'}
      style={({ pressed }) => ({
        width: '47%',
        minHeight: 150,
        borderRadius: 24,
        borderWidth: state ? 4 : 2,
        borderColor: border,
        backgroundColor: state === 'done' ? palette.goldSoft : palette.surface,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
        padding: 10,
        opacity: pressed ? 0.85 : state === 'done' ? 0.7 : 1,
      })}
    >
      <AppText style={{ fontSize: 56, lineHeight: 66 }}>{picture}</AppText>
      <AppText variant="heading" style={{ textAlign: 'center' }}>{label}</AppText>
    </Pressable>
  );
}

/** Saint Match with big face-up picture cards (ages 2–4 and 5–7): tap a saint, then their picture. */
export function ToddlerMatch({ deck, onAgain, kicker = 'Ages 2–4 · no timer', why }: { deck: ToddlerCard[]; onAgain: () => void; kicker?: string; why?: Record<string, string> }) {
  const [picked, setPicked] = useState<ToddlerCard | null>(null);
  const [done, setDone] = useState<string[]>([]);
  const [message, setMessage] = useState('Tap a saint, then their picture.');
  const [hint, setHint] = useState<string | null>(null);
  const finished = done.length * 2 === deck.length;
  const tap = (card: ToddlerCard) => {
    if (!picked) {
      setPicked(card);
      setHint(null);
      setMessage(card.side === 'saint' ? 'Now find ' + card.label + '’s picture.' : 'Now find the saint.');
      return;
    }
    if (picked.key === card.key) return;
    if (toddlerIsMatch(picked, card)) {
      const next = [...done, card.pairId];
      setDone(next);
      const line = why?.[card.pairId];
      setMessage(next.length * 2 === deck.length ? 'You matched them all! 🎉' : CHEERS[next.length % CHEERS.length] + ' ⭐' + (line ? ' ' + line : ''));
    } else {
      setMessage(NUDGES[done.length % NUDGES.length]);
      setHint(deck.find((c) => c.pairId === picked.pairId && c.key !== picked.key)?.key ?? null);
    }
    setPicked(null);
  };
  return (
    <Screen back title="Saint Match" kicker={kicker}>
      <AppText variant="title" style={{ textAlign: 'center' }}>{message}</AppText>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 14, justifyContent: 'center' }}>
        {deck.map((card) => (
          <BigTile
            key={card.key}
            testID={'toddler-card-' + card.key}
            picture={card.picture}
            label={card.label}
            onPress={() => tap(card)}
            state={done.includes(card.pairId) ? 'done' : picked?.key === card.key ? 'picked' : hint === card.key ? 'hint' : null}
          />
        ))}
      </View>
      {finished ? <Button testID="game-again" label="Play again" onPress={onAgain} /> : null}
    </Screen>
  );
}

/** Story Order with big picture steps: tap them in order into numbered slots. Three steps for 2–4, four for 5–7, five for 8–11. */
export function ToddlerStoryOrder({ story, rng, onAgain, kicker = 'Ages 2–4 · tap in order' }: { story: { title: string; ref?: string; steps: PictureStep[] }; rng: Rng; onAgain: () => void; kicker?: string }) {
  const { palette } = useTheme();
  const n = story.steps.length;
  const [order] = useState(() => {
    const base = story.steps.map((_, i) => i);
    let mixed = shuffle(base, rng);
    for (let i = 0; i < 4 && mixed.every((v, k) => v === k); i += 1) mixed = shuffle(base, rng);
    return mixed;
  });
  const [placed, setPlaced] = useState<number[]>([]);
  const [message, setMessage] = useState('What happens first?');
  const finished = placed.length === n;
  const tap = (index: number) => {
    const result = placeStep(placed, index);
    setPlaced(result.placed);
    if (!result.ok) setMessage(NUDGES[placed.length % NUDGES.length] + ' What happens ' + (placed.length === 0 ? 'first' : 'next') + '?');
    else if (result.placed.length === n) setMessage('You told the whole story! 🎉');
    else setMessage(CHEERS[result.placed.length % CHEERS.length] + ' What happens next?');
  };
  const wide = n > 3;
  return (
    <Screen back title="Story Order" kicker={kicker}>
      <AppText variant="label" style={{ textAlign: 'center' }}>{story.title}{story.ref ? ' · ' + story.ref : ''}</AppText>
      <AppText variant="title" style={{ textAlign: 'center' }}>{message}</AppText>
      <View style={{ gap: 10 }}>
        {story.steps.map((_, slot) => {
          const step = placed[slot] !== undefined ? story.steps[placed[slot]] : null;
          return (
            <View key={slot} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 72, borderRadius: 20, borderWidth: 2, borderStyle: step ? 'solid' : 'dashed', borderColor: step ? palette.success : palette.line, backgroundColor: step ? palette.goldSoft : palette.surface, padding: 10 }}>
              <View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: palette.accent, alignItems: 'center', justifyContent: 'center' }}>
                <AppText variant="title" color="#FFFFFF">{String(slot + 1)}</AppText>
              </View>
              {step ? (
                <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <AppText style={{ fontSize: 30, lineHeight: 38 }}>{step.picture}</AppText>
                  <AppText variant={wide ? undefined : 'heading'} style={{ flex: 1 }}>{step.text}</AppText>
                </View>
              ) : (
                <AppText variant="heading" color={palette.muted}>{n === 3 ? STEP_NAMES[slot] : slot === 0 ? 'First' : slot === n - 1 ? 'Last' : 'Then'}</AppText>
              )}
            </View>
          );
        })}
      </View>
      {!finished ? (
        wide ? (
          <View style={{ gap: 10 }}>
            {order.filter((i) => !placed.includes(i)).map((i) => (
              <Pressable key={i} testID={'toddler-step-' + i} accessibilityRole="button" accessibilityLabel={story.steps[i].text} onPress={() => tap(i)} style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 64, borderRadius: 18, borderWidth: 2, borderColor: palette.line, backgroundColor: pressed ? palette.surfaceAlt : palette.surface, padding: 12 })}>
                <AppText style={{ fontSize: 30, lineHeight: 38 }}>{story.steps[i].picture}</AppText>
                <AppText style={{ flex: 1 }}>{story.steps[i].text}</AppText>
              </Pressable>
            ))}
          </View>
        ) : (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 14, justifyContent: 'center' }}>
            {order.filter((i) => !placed.includes(i)).map((i) => (
              <BigTile key={i} testID={'toddler-step-' + i} picture={story.steps[i].picture} label={story.steps[i].text} onPress={() => tap(i)} />
            ))}
          </View>
        )
      ) : (
        <Button testID="game-again" label="Another story" onPress={onAgain} />
      )}
    </Screen>
  );
}

/** Who is this? for ages 2–4: one big picture, one short question, two big choices. */
export function ToddlerWho({ card, rng, onAgain }: { card: WhoCard; rng: Rng; onAgain: () => void }) {
  const { palette } = useTheme();
  const [choices] = useState(() => shuffle([card.answer, card.other], rng));
  const [message, setMessage] = useState<string | null>(null);
  const [right, setRight] = useState(false);
  return (
    <Screen back title="Who is this?" kicker="Ages 2–4 · two big choices">
      <View style={{ alignItems: 'center', gap: 8, paddingVertical: 8 }}>
        <View style={{ width: 140, height: 140, borderRadius: 70, backgroundColor: palette.goldSoft, alignItems: 'center', justifyContent: 'center' }}>
          <AppText style={{ fontSize: 72, lineHeight: 84 }}>{card.picture}</AppText>
        </View>
        <AppText variant="title" style={{ textAlign: 'center' }}>{card.question}</AppText>
      </View>
      <View style={{ flexDirection: 'row', gap: 14 }}>
        {choices.map((choice) => (
          <Pressable
            key={choice}
            testID={'who-choice-' + (choice === card.answer ? 'right' : 'other')}
            accessibilityRole="button"
            accessibilityLabel={choice}
            disabled={right}
            onPress={() => {
              if (choice === card.answer) { setRight(true); setMessage(CHEERS[card.id.length % CHEERS.length] + ' It is ' + card.answer + '! ⭐'); }
              else setMessage(NUDGES[card.id.length % NUDGES.length]);
            }}
            style={({ pressed }) => ({ flex: 1, minHeight: 96, borderRadius: 24, borderWidth: right && choice === card.answer ? 4 : 2, borderColor: right && choice === card.answer ? palette.success : palette.line, backgroundColor: pressed ? palette.surfaceAlt : palette.surface, alignItems: 'center', justifyContent: 'center', padding: 10 })}
          >
            <AppText variant="heading" style={{ textAlign: 'center', fontSize: 20 }}>{choice}</AppText>
          </Pressable>
        ))}
      </View>
      {message ? <AppText variant="title" style={{ textAlign: 'center' }}>{message}</AppText> : null}
      {right ? <Button testID="game-again" label="Another one" onPress={onAgain} /> : null}
    </Screen>
  );
}
