import { router, useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';
import { ListScreen } from '../../../components/ListScreen';
import { AppText, Card, EmptyState, LockDot, Screen } from '../../../components/ui';
import { bookPrayerLocked, bookPrayersFor, prayerBookMeta } from '../../../prayerbook/library';
import { useFamily } from '../../../state/FamilyContext';

export default function ChapterScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { ageBand, family, isPremium } = useFamily();
  const meta = prayerBookMeta();
  const index = meta.chapters.findIndex((c) => c.id === id);
  if (index < 0) {
    return (
      <Screen back title="Prayer Book">
        <EmptyState title="Not found" body="This chapter is not in the Prayer Book." />
      </Screen>
    );
  }
  const list = bookPrayersFor(index, ageBand, (family?.contentAccess ?? 'age-matched') === 'all-ages');
  return (
    <ListScreen
      back
      title={meta.chapters[index].title.replace(/\s+prayers$/i, '')}
      kicker={list.length + ' prayers'}
      data={list}
      keyOf={(p) => p.id}
      renderItem={(p, i) => {
        const header = p.s && p.s !== list[i - 1]?.s ? p.s : null;
        return (
          <View style={{ gap: 8 }}>
            {header ? <AppText variant="label" accessibilityRole="header">{header}</AppText> : null}
            <Card accessibilityLabel={p.t} onPress={() => router.push({ pathname: '/prayer-book/[id]', params: { id: p.id } })}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <AppText variant="heading" style={{ flex: 1 }}>{p.t}</AppText>
                {bookPrayerLocked(p, isPremium) ? <LockDot /> : null}
              </View>
            </Card>
          </View>
        );
      }}
    />
  );
}
