import { router, useLocalSearchParams } from 'expo-router';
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
      <Screen back title="Prayer book">
        <EmptyState title="Not found" body="This chapter is not in the prayer book." />
      </Screen>
    );
  }
  const list = bookPrayersFor(index, ageBand, (family?.contentAccess ?? 'age-matched') === 'all-ages');
  let section = '';
  return (
    <Screen back title={meta.chapters[index].title}>
      {list.map((p) => {
        const header = p.s && p.s !== section ? p.s : null;
        section = p.s;
        return (
          <Card key={p.id} onPress={() => router.push({ pathname: '/prayer-book/[id]', params: { id: p.id } })}>
            {header ? <AppText variant="small">{header}</AppText> : null}
            <AppText variant="heading">{p.t}</AppText>
            {bookPrayerLocked(p, isPremium) ? <LockDot /> : null}
          </Card>
        );
      })}
    </Screen>
  );
}
