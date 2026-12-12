import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';
import { ListenButton } from '../../components/Listen';
import { AppText, Button, EmptyState, Screen } from '../../components/ui';
import { GENTLE, pictureGameById, type PicChoice } from '../../features/pictureGames';
import { useTheme } from '../../theme/ThemeContext';
import { liturgical, radius, touch } from '../../theme/tokens';

function PictureCard({ choice, onPress, state, hidden }: { choice: PicChoice; onPress: () => void; state?: 'yes' | 'again' | null; hidden?: boolean }) {
  const { palette } = useTheme();
  const tint = choice.tone ? liturgical[choice.tone] : palette.gold;
  const bg = state === 'yes' ? palette.successSoft : state === 'again' ? palette.tryAgainSoft : palette.surface;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={hidden ? 'Hidden card' : choice.label}
      onPress={onPress}
      style={({ pressed }) => ({ width: '30%', flexGrow: 1, minHeight: touch.toddler * 2, alignItems: 'center', justifyContent: 'center', gap: 6, padding: 8, borderRadius: radius.md, borderWidth: 1, borderColor: state === 'yes' ? palette.success : palette.line, backgroundColor: pressed ? palette.surfaceAlt : bg })}
    >
      <MaterialCommunityIcons name={hidden ? 'help-circle-outline' : choice.icon} size={52} color={hidden ? palette.muted : tint} />
      {hidden ? null : <AppText variant="small" color={palette.ink} style={{ textAlign: 'center' }}>{choice.label}</AppText>}
    </Pressable>
  );
}

/** Plays one picture game. Feedback is gentle and there is no score. */
export default function PictureGameScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const game = id ? pictureGameById(id) : null;
  const [round, setRound] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [open, setOpen] = useState<number[]>([]);
  const [matched, setMatched] = useState<string[]>([]);
  const deck = useMemo(() => {
    const pairs = game?.pairs ?? [];
    const cards = [...pairs, ...pairs].map((c, i) => ({ c, i }));
    return cards.sort((a, b) => ((a.i * 7 + 3) % cards.length) - ((b.i * 7 + 3) % cards.length)).map((x) => x.c);
  }, [game]);
  const { palette } = useTheme();
  if (!game) {
    return (
      <Screen back title="Picture play">
        <EmptyState title="Not found" body="This game is not in the app." />
      </Screen>
    );
  }
  if (game.kind === 'pairs') {
    const flip = (index: number) => {
      if (open.includes(index) || matched.includes(deck[index].id)) return;
      if (open.length === 2) return setOpen([index]);
      const next = [...open, index];
      setOpen(next);
      if (next.length === 2 && deck[next[0]].id === deck[next[1]].id) {
        setMatched([...matched, deck[index].id]);
        setOpen([]);
      }
    };
    const all = matched.length === (game.pairs ?? []).length;
    return (
      <Screen back title={game.title} kicker={game.blurb}>
        <AppText>{all ? 'Every animal has its pair, safe on the ark!' : 'Tap two cards. Can you find two the same?'}</AppText>
        <ListenButton id={'pic-' + game.id} text="God told Noah to bring the animals two by two. Can you find two the same?" />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
          {deck.map((c, i) => (
            <PictureCard key={i} choice={c} hidden={!open.includes(i) && !matched.includes(c.id)} state={matched.includes(c.id) ? 'yes' : null} onPress={() => flip(i)} />
          ))}
        </View>
        {all ? <Button label="Play again" onPress={() => { setMatched([]); setOpen([]); }} /> : null}
      </Screen>
    );
  }
  const r = game.rounds[round % game.rounds.length];
  const correct = picked === r.answer;
  return (
    <Screen back title={game.title} kicker={'Picture ' + ((round % game.rounds.length) + 1) + ' of ' + game.rounds.length}>
      <AppText variant="heading">{r.prompt}</AppText>
      <ListenButton id={'pic-' + game.id + '-' + round} text={r.prompt} />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        {r.choices.map((c) => (
          <PictureCard key={c.id} choice={c} state={picked === c.id ? (c.id === r.answer ? 'yes' : 'again') : null} onPress={() => setPicked(c.id)} />
        ))}
      </View>
      {picked ? (
        <View style={{ padding: 12, borderRadius: radius.md, backgroundColor: correct ? palette.successSoft : palette.tryAgainSoft }}>
          <AppText color={correct ? palette.successInk : palette.tryAgainInk}>{correct ? GENTLE.yes + ' ' + r.why : GENTLE.again}</AppText>
        </View>
      ) : null}
      {correct ? <Button label="Next picture" icon="chevron-forward" onPress={() => { setPicked(null); setRound(round + 1); }} /> : null}
    </Screen>
  );
}
