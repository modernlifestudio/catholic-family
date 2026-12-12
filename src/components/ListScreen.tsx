import type { ReactElement, ReactNode } from 'react';
import { FlatList, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../theme/ThemeContext';
import { space } from '../theme/tokens';
import { Screen } from './ui';

/**
 * A virtualised list screen: the header (title, search, filters) scrolls with the list,
 * and only the rows on screen are rendered. Use for long lists (quizzes, saints, chapters, results).
 */
export function ListScreen<T>({
  title,
  kicker,
  back,
  header,
  data,
  keyOf,
  renderItem,
  empty,
  footer,
}: {
  title?: string;
  kicker?: string;
  back?: boolean;
  header?: ReactNode;
  data: readonly T[];
  keyOf: (item: T, index: number) => string;
  renderItem: (item: T, index: number) => ReactElement | null;
  empty?: ReactElement | null;
  footer?: ReactNode;
}) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { palette } = useTheme();
  const columnMax = width >= 768 ? Math.min(1040, width - 48) : 760;
  const pad = Math.max(space.lg, (width - columnMax) / 2);
  return (
    <Screen title={title} kicker={kicker} back={back} scroll={false} footer={footer}>
      <FlatList
        style={{ marginHorizontal: -space.lg, backgroundColor: palette.bg }}
        contentContainerStyle={{ paddingHorizontal: pad, paddingBottom: insets.bottom + 24, gap: 12 }}
        data={data}
        keyExtractor={keyOf}
        renderItem={({ item, index }) => renderItem(item, index)}
        ListHeaderComponent={header ? <View style={{ gap: 14, paddingBottom: 4 }}>{header}</View> : undefined}
        ListEmptyComponent={empty ?? undefined}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        initialNumToRender={12}
        windowSize={7}
        removeClippedSubviews
      />
    </Screen>
  );
}
