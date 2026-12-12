import Svg, { Circle, Path, Rect } from 'react-native-svg';
import type { StationEmblem as Kind } from '../features/stations';
import { useTheme } from '../theme/ThemeContext';

/** Calm, minimal emblems for the Stations of the Cross, drawn in theme colours only. */
export function StationEmblem({ kind, size = 120 }: { kind: Kind; size?: number }) {
  const { palette } = useTheme();
  const ink = palette.ink;
  const gold = palette.accent;
  const soft = palette.goldSoft;
  const stroke = { stroke: ink, strokeWidth: 2.5, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };
  const crossPath = 'M45 15 H55 V40 H75 V50 H55 V90 H45 V50 H25 V40 H45 Z';
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100" accessibilityLabel={'Emblem: ' + kind}>
      <Circle cx={50} cy={50} r={47} fill={soft} stroke={palette.line} strokeWidth={1} />
      {kind === 'scroll' ? <><Rect x={28} y={28} width={44} height={44} rx={4} fill={palette.surface} {...stroke} /><Path d="M36 42 H64 M36 52 H64 M36 62 H54" fill="none" {...stroke} /></> : null}
      {kind === 'cross' ? <Path d={crossPath} fill={gold} {...stroke} /> : null}
      {kind === 'fall' ? <><Path d={crossPath} fill={gold} {...stroke} transform="rotate(-30 50 50)" /><Path d="M18 84 H82" fill="none" {...stroke} /></> : null}
      {kind === 'heart' ? <Path d="M50 78 Q18 56 26 36 Q36 20 50 34 Q64 20 74 36 Q82 56 50 78 Z" fill={gold} {...stroke} /> : null}
      {kind === 'hands' ? <><Path d="M20 62 Q34 48 50 56 Q66 48 80 62 L72 72 Q50 64 28 72 Z" fill={gold} {...stroke} /><Path d={crossPath} fill={palette.surface} {...stroke} transform="scale(0.5) translate(50 10)" /></> : null}
      {kind === 'cloth' ? <><Path d="M24 30 H76 V70 Q50 80 24 70 Z" fill={palette.surface} {...stroke} /><Circle cx={50} cy={50} r={10} fill={gold} {...stroke} /></> : null}
      {kind === 'tear' ? <Path d="M50 22 Q70 52 50 76 Q30 52 50 22 Z" fill={gold} {...stroke} /> : null}
      {kind === 'robe' ? <Path d="M36 24 H64 L76 40 L68 46 V80 H32 V46 L24 40 Z" fill={gold} {...stroke} /> : null}
      {kind === 'nails' ? <Path d="M34 24 V72 L38 80 L42 72 V24 Z M58 24 V72 L62 80 L66 72 V24 Z M30 24 H46 M54 24 H70" fill={gold} {...stroke} /> : null}
      {kind === 'sun' ? <><Circle cx={50} cy={74} r={14} fill={palette.surface} {...stroke} /><Path d={crossPath} fill={gold} {...stroke} transform="scale(0.8) translate(12 0)" /></> : null}
      {kind === 'arms' ? <><Path d="M20 60 Q50 86 80 60" fill="none" {...stroke} /><Path d="M30 54 H70 V62 H30 Z" fill={gold} {...stroke} /></> : null}
      {kind === 'tomb' ? <><Path d="M18 80 V52 Q50 18 82 52 V80 Z" fill={palette.surface} {...stroke} /><Circle cx={62} cy={66} r={14} fill={gold} {...stroke} /></> : null}
    </Svg>
  );
}
