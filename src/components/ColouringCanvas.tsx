import Svg, { Path } from 'react-native-svg';
import type { Fills } from '../colouring/engine';
import { outlineWidth, type ColouringPage } from '../colouring/pages';

const OUTLINE = '#3A3346';

/** Draws a colouring page. With onFill, each region is a tap target; without it, a still thumbnail. */
export function ColouringCanvas({ page, fills, onFill, size }: { page: ColouringPage; fills: Fills; onFill?: (regionId: string) => void; size?: number }) {
  return (
    <Svg viewBox="0 0 200 200" width={size ?? '100%'} height={size ?? undefined} style={size ? undefined : { aspectRatio: 1 }} accessibilityLabel={page.title + ' colouring page'}>
      {page.regions.map((region) => (
        <Path
          key={region.id}
          d={region.d}
          fill={fills[region.id] ?? '#FFFFFF'}
          fillRule={region.evenOdd ? 'evenodd' : 'nonzero'}
          stroke={OUTLINE}
          strokeWidth={region.id === 'background' ? 0 : outlineWidth(page)}
          strokeLinejoin="round"
          onPress={onFill ? () => onFill(region.id) : undefined}
        />
      ))}
      {(page.lines ?? []).map((d, i) => (
        <Path key={'line' + i} d={d} fill="none" stroke={OUTLINE} strokeWidth={outlineWidth(page)} strokeLinecap="round" />
      ))}
    </Svg>
  );
}
