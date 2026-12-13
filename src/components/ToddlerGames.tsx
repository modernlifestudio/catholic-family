import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { AppText, Button, Screen } from './ui';
import { useTheme } from '../theme/ThemeContext';
import {
  CHEERS,
  NUDGES,
  STEP_NAMES,
  placeStep,
  toddlerIsMatch,
  toddlerMatchDeck,
  toddlerStory,
  type ToddlerCard,
} from '../logic/toddler';
import { shuffle, type Rng } from '../logic/games';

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

/** Saint Match for ages 2–4: four big face-up cards, tap a saint then their picture. */
export function ToddlerMatch({ rng, onAgain }: { rng: Rng; onAgain: () => void }) {
  const [deck] = useState<ToddlerCard[]>(() => toddlerMatchDeck(rng));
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
      setMessage(next.length * 2 === deck.length ? 'You matched them all! 🎉' : CHEERS[next.length % CHEERS.length] + ' ⭐');
    } else {
      setMessage(NUDGES[done.length % NUDGES.length]);
      setHint(deck.find((c) => c.pairId === picked.pairId && c.key !== picked.key)?.key ?? null);
    }
    setPicked(null);
  };
  return (
    <Screen back title="Saint Match" kicker="Ages 2–4 · no timer">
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
      {finished ? <Button label="Play again" onPress={onAgain} /> : null}
    </Screen>
  );
}

/** Story Order for ages 2–4: three big pictures, tap them in order into slots 1, 2, 3. */
export function ToddlerStoryOrder({ rng, onAgain }: { rng: Rng; onAgain: () => void }) {
  const { palette } = useTheme();
  const [story] = useState(() => toddlerStory(rng));
  const [order] = useState(() => shuffle([0, 1, 2], rng));
  const [placed, setPlaced] = useState<number[]>([]);
  const [message, setMessage] = useState('What happens first?');
  const finished = placed.length === 3;
  const tap = (index: number) => {
    const result = placeStep(placed, index);
    setPlaced(result.placed);
    if (!result.ok) setMessage(NUDGES[placed.length % NUDGES.length] + ' What happens ' + (placed.length === 0 ? 'first' : 'next') + '?');
    else if (result.placed.length === 3) setMessage('You told the whole story! 🎉');
    else setMessage(CHEERS[result.placed.length % CHEERS.length] + ' What happens next?');
  };
  return (
    <Screen back title="Story Order" kicker="Ages 2–4 · tap in order">
      <AppText variant="label" style={{ textAlign: 'center' }}>{story.title}</AppText>
      <AppText variant="title" style={{ textAlign: 'center' }}>{message}</AppText>
      <View style={{ gap: 10 }}>
        {[0, 1, 2].map((slot) => {
          const step = placed[slot] !== undefined ? story.steps[placed[slot]] : null;
          return (
            <View key={slot} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 78, borderRadius: 20, borderWidth: 2, borderStyle: step ? 'solid' : 'dashed', borderColor: step ? palette.success : palette.line, backgroundColor: step ? palette.goldSoft : palette.surface, padding: 10 }}>
              <View style={{ width: 52, height: 52, borderRadius: 26, backgroundColor: palette.accent, alignItems: 'center', justifyContent: 'center' }}>
                <AppText variant="title" color="#FFFFFF">{String(slot + 1)}</AppText>
              </View>
              {step ? (
                <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <AppText style={{ fontSize: 34, lineHeight: 42 }}>{step.picture}</AppText>
                  <AppText variant="heading" style={{ flex: 1 }}>{step.text}</AppText>
                </View>
              ) : (
                <AppText variant="heading" color={palette.muted}>{STEP_NAMES[slot]}</AppText>
              )}
            </View>
          );
        })}
      </View>
      {!finished ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 14, justifyContent: 'center' }}>
          {order.filter((i) => !placed.includes(i)).map((i) => (
            <BigTile key={i} testID={'toddler-step-' + i} picture={story.steps[i].picture} label={story.steps[i].text} onPress={() => tap(i)} />
          ))}
        </View>
      ) : (
        <Button label="Another story" onPress={onAgain} />
      )}
    </Screen>
  );
}
