import { router } from 'expo-router';
import { useState } from 'react';
import { AppText, Card, LockDot, Screen, SearchField, SectionHeader } from '../../components/ui';
import { bookPrayerLocked, bookPrayersFor, prayerBookMeta, searchBook } from '../../prayerbook/library';
import { useFamily } from '../../state/FamilyContext';

export default function PrayerBookScreen() {
  const { ageBand, family, isPremium } = useFamily();
  const allAges = (family?.contentAccess ?? 'age-matched') === 'all-ages';
  const [query, setQuery] = useState('');
  const meta = prayerBookMeta();
  const results = searchBook(query, ageBand, allAges);
  return (
    <Screen back title="Prayer book" kicker={meta.source.title}>
      <SearchField value={query} onChangeText={setQuery} placeholder="Search the prayer book" />
      {query.trim()
        ? results.map((p) => (
            <Card key={p.id} onPress={() => router.push({ pathname: '/prayer-book/[id]', params: { id: p.id } })}>
              <AppText variant="heading">{p.t}</AppText>
              <AppText variant="small">{meta.chapters[p.c]?.title}</AppText>
              {bookPrayerLocked(p, isPremium) ? <LockDot /> : null}
            </Card>
          ))
        : meta.chapters.map((chapter, index) => {
            const count = bookPrayersFor(index, ageBand, allAges).length;
            if (count === 0) return null;
            return (
              <Card key={chapter.id} onPress={() => router.push({ pathname: '/prayer-book/chapter/[id]', params: { id: chapter.id } })}>
                <AppText variant="heading">{chapter.title}</AppText>
                <AppText variant="small">{count} prayers</AppText>
              </Card>
            );
          })}
      <SectionHeader title="More" />
      <Card onPress={() => router.push('/devotions')}>
        <AppText variant="heading">Novenas, litanies and saints</AppText>
      </Card>
      <Card onPress={() => router.push('/personal-dates')}>
        <AppText variant="heading">Our special dates</AppText>
        <AppText variant="small">Baptism days, patron saints and people we remember</AppText>
      </Card>
      <Card onPress={() => router.push('/acknowledgements')}>
        <AppText variant="small">Sources and acknowledgements</AppText>
      </Card>
    </Screen>
  );
}
