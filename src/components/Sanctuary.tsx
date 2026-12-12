import { useRef, useState, type ComponentRef } from 'react';
import { ScrollView, View, type LayoutChangeEvent } from 'react-native';
import { AppText } from './ui';
import { bayName, sanctuaryBays, type SanctuaryState } from '../logic/sanctuary';
import Svg, { Circle, Defs, Ellipse, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import { candlePlaces, SANCTUARY_VISIBLE } from '../logic/sanctuary';

/** A warm chapel arch with 42 candle places; lit places hold a flame. Purely visual, no numbers. */
export function SanctuaryArt({ lit, height = 260 }: { lit: number; height?: number }) {
  const places = candlePlaces();
  const shown = Math.min(lit, SANCTUARY_VISIBLE);
  return (
    <Svg viewBox="0 0 300 260" width="100%" height={height} accessibilityLabel="Candles glowing in a small chapel">
      <Defs>
        <LinearGradient id="wall" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#3A2E4A" />
          <Stop offset="1" stopColor="#1F1A2B" />
        </LinearGradient>
        <RadialGradient id="glow" cx="0.5" cy="0.5" r="0.5">
          <Stop offset="0" stopColor="#FFD98A" stopOpacity="0.9" />
          <Stop offset="1" stopColor="#FFD98A" stopOpacity="0" />
        </RadialGradient>
      </Defs>
      <Rect x="0" y="0" width="300" height="260" rx="22" fill="#F4EFE4" />
      <Path d="M30 250 L30 110 Q30 18 150 14 Q270 18 270 110 L270 250 Z" fill="url(#wall)" />
      <Path d="M138 40 h24 v20 h20 v22 h-20 v48 h-24 v-48 h-20 v-22 h20 z" fill="#C9A45C" opacity={0.85} />
      {[0, 1, 2, 3, 4].map((row) => (
        <Rect key={row} x={40 + row * 13} y={236 - row * 34} width={220 - row * 26} height={8} rx={3} fill="#6E5A3C" />
      ))}
      {places.map((p, i) => {
        const on = i < shown;
        return (
          <Rect key={'c' + i} x={p.x - 3.5} y={p.y - 14} width={7} height={14} rx={2} fill={on ? '#F7F1E1' : '#5A4E66'} />
        );
      })}
      {places.slice(0, shown).map((p, i) => (
        <Circle key={'g' + i} cx={p.x} cy={p.y - 18} r={12} fill="url(#glow)" />
      ))}
      {places.slice(0, shown).map((p, i) => (
        <Ellipse key={'f' + i} cx={p.x} cy={p.y - 19} rx={2.6} ry={5} fill="#FFB648" />
      ))}
    </Svg>
  );
}

/**
 * The scrollable sanctuary: one chapel bay per 42 lights, swiped sideways. It opens on the newest bay.
 * Quiet dots show where you are; there are no numbers anywhere.
 */
export function SanctuaryGallery({ state, height = 260 }: { state: SanctuaryState; height?: number }) {
  const bays = sanctuaryBays(state);
  const [width, setWidth] = useState(0);
  const [page, setPage] = useState(bays.length - 1);
  const ref = useRef<ComponentRef<typeof ScrollView>>(null);
  const onLayout = (e: LayoutChangeEvent) => {
    const w = Math.round(e.nativeEvent.layout.width);
    if (w && w !== width) {
      setWidth(w);
      requestAnimationFrame(() => ref.current?.scrollTo({ x: w * (bays.length - 1), animated: false }));
    }
  };
  return (
    <View onLayout={onLayout} style={{ gap: 10 }}>
      <ScrollView
        ref={ref}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={(e) => width && setPage(Math.round(e.nativeEvent.contentOffset.x / width))}
        accessibilityLabel="Sanctuary chapels. Swipe to see earlier candles."
      >
        {bays.map((lit, i) => (
          <View key={i} style={{ width: width || 1, gap: 6 }}>
            <SanctuaryArt lit={lit} height={height} />
            <AppText variant="label" style={{ textAlign: 'center' }}>{bayName(i)}</AppText>
          </View>
        ))}
      </ScrollView>
      {bays.length > 1 ? (
        <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 6, flexWrap: 'wrap' }} accessibilityElementsHidden>
          {bays.map((_, i) => (
            <View key={i} style={{ width: i === page ? 16 : 6, height: 6, borderRadius: 3, backgroundColor: i === page ? '#B08D57' : '#D9CFBD' }} />
          ))}
        </View>
      ) : null}
    </View>
  );
}
