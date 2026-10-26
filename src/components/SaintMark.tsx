import { View } from 'react-native';
import { AppText } from './ui';
import { saintMark, type SaintSymbol } from '../logic/saintArt';

export function SaintMark({
  saint,
}: {
  saint: { id: string; name: string; role?: string | null; patronage?: string[] | null };
}) {
  const mark = saintMark(saint);
  return (
    <View
      accessibilityLabel={mark.caption}
      style={{
        height: 260,
        borderRadius: 26,
        backgroundColor: mark.wash,
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: '#E7D7B8',
      }}
    >
      <View
        style={{
          width: mark.symbol === 'book' || mark.symbol === 'keys' ? 148 : 168,
          height: mark.symbol === 'bird' || mark.symbol === 'shell' ? 120 : 168,
          borderRadius: mark.symbol === 'cross' ? 80 : mark.symbol === 'book' ? 8 : mark.symbol === 'lily' || mark.symbol === 'flame' ? 70 : 84,
          borderWidth: 3,
          borderColor: '#E7D7B8',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: 'rgba(255,253,248,0.08)',
        }}
      >
        <Symbol shape={mark.symbol} />
        <AppText style={{ color: mark.ink, fontSize: 42, lineHeight: 48, marginTop: 4 }}>{mark.letter}</AppText>
      </View>
      <AppText variant="small" style={{ color: '#E7D7B8', marginTop: 14, paddingHorizontal: 16, textAlign: 'center' }}>
        {mark.caption}
      </AppText>
    </View>
  );
}

function Symbol({ shape }: { shape: SaintSymbol }) {
  const gold = '#E7D7B8';
  if (shape === 'cross') {
    return (
      <View style={{ width: 54, height: 54, alignItems: 'center', justifyContent: 'center' }}>
        <View style={{ position: 'absolute', width: 8, height: 46, backgroundColor: gold, borderRadius: 2 }} />
        <View style={{ position: 'absolute', width: 36, height: 8, backgroundColor: gold, borderRadius: 2 }} />
      </View>
    );
  }
  if (shape === 'rose' || shape === 'heart') {
    return <View style={{ width: 36, height: 36, borderRadius: 18, borderWidth: 3, borderColor: gold }} />;
  }
  if (shape === 'keys') {
    return <View style={{ width: 40, height: 16, borderWidth: 3, borderColor: gold, borderRadius: 8 }} />;
  }
  if (shape === 'book') {
    return <View style={{ width: 32, height: 40, borderWidth: 3, borderColor: gold, borderRadius: 2 }} />;
  }
  if (shape === 'bird') {
    return <View style={{ width: 44, height: 18, borderWidth: 3, borderColor: gold, borderRadius: 12 }} />;
  }
  if (shape === 'flame') {
    return <View style={{ width: 18, height: 36, borderWidth: 3, borderColor: gold, borderRadius: 12 }} />;
  }
  if (shape === 'lily') {
    return <View style={{ width: 8, height: 40, backgroundColor: gold, borderRadius: 4 }} />;
  }
  if (shape === 'shell') {
    return <View style={{ width: 40, height: 24, borderTopWidth: 3, borderColor: gold, borderTopLeftRadius: 20, borderTopRightRadius: 20 }} />;
  }
  return <AppText style={{ color: gold, fontSize: 22 }}>✦</AppText>;
}
