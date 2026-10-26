import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { packModel } from '../logic/sheets';
import { AppText } from './ui';
import { colors, tiles } from '../theme/tokens';

const FILLS = ['#F7F1E6', '#F6C1D4', '#F8D7A8', '#B7E0D8', '#C9D7F8', '#E7D4F5'];

export function PrintablePack({
  age,
  theme,
  scripture,
  ccc,
}: {
  age: string;
  theme: string;
  scripture?: string | null;
  ccc?: string | null;
}) {
  const model = packModel({ age, theme, scripture, ccc });
  const [fill, setFill] = useState(0);
  const paintable = model.kind === 'colouring' || model.kind === 'trace';
  return (
    <View style={{ gap: 12 }}>
      <AppText variant="label">{model.kicker}</AppText>
      {paintable ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Colouring plate for ${theme}. Tap to change the colour.`}
          onPress={() => setFill((value) => (value + 1) % FILLS.length)}
          style={{
            minHeight: 220,
            borderRadius: 24,
            borderWidth: 2,
            borderColor: colors.ink,
            backgroundColor: '#fffdf8',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 16,
          }}
        >
          <Plate symbol={model.symbol} fill={FILLS[fill] ?? FILLS[0]} word={theme} />
        </Pressable>
      ) : null}
      {model.prompts.map((prompt, index) => (
        <View key={prompt} style={{ gap: 6 }}>
          <AppText>
            {index + 1}. {prompt}
          </AppText>
          <View style={{ borderBottomWidth: 1, borderBottomColor: colors.line, height: 28 }} />
          {model.kind === 'journal' || model.kind === 'exam' ? (
            <View style={{ borderBottomWidth: 1, borderBottomColor: colors.line, height: 28 }} />
          ) : null}
        </View>
      ))}
      <AppText variant="small">{model.parentNote}</AppText>
    </View>
  );
}

function Plate({ symbol, fill, word }: { symbol: string; fill: string; word: string }) {
  const ink = colors.ink;
  const shape =
    symbol === 'heart' || symbol === 'rose' ? (
      <View style={{ width: 88, height: 88, borderRadius: 44, borderWidth: 4, borderColor: ink, backgroundColor: fill }} />
    ) : symbol === 'candle' || symbol === 'lily' ? (
      <View style={{ width: 28, height: 120, borderWidth: 4, borderColor: ink, backgroundColor: fill, borderRadius: 8 }} />
    ) : symbol === 'fish' || symbol === 'dove' || symbol === 'bird' ? (
      <View style={{ width: 120, height: 48, borderWidth: 4, borderColor: ink, backgroundColor: fill, borderRadius: 24 }} />
    ) : (
      <View style={{ width: 120, height: 150, alignItems: 'center', justifyContent: 'center' }}>
        <View style={{ position: 'absolute', width: 22, height: 130, borderWidth: 4, borderColor: ink, backgroundColor: fill, borderRadius: 4 }} />
        <View style={{ position: 'absolute', width: 90, height: 22, borderWidth: 4, borderColor: ink, backgroundColor: fill, borderRadius: 4, top: 36 }} />
      </View>
    );
  return (
    <View style={{ alignItems: 'center', gap: 12 }}>
      {shape}
      <AppText variant="heading" style={{ color: tiles.calendar }}>
        {word}
      </AppText>
    </View>
  );
}
