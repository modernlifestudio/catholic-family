import { router, useLocalSearchParams } from 'expo-router';
import { Reader } from '../../components/Reader';
import { AppText, Card, EmptyState, Screen } from '../../components/ui';
import { getSeason, monthlyChallenges, sundays } from '../../content/catalog';
import { preferAgeItems } from '../../logic/age';
import { formatLong } from '../../logic/dates';
import { seasonLocked } from '../../logic/premium';
import { reviewLabel } from '../../logic/text';
import { useFamily } from '../../state/FamilyContext';

export default function ProgrammeScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const season = id ? getSeason(id) : null;
  const { isPremium, ageBand, family } = useFamily();
  if (!season) {
    return (
      <Screen back title="Season">
        <EmptyState title="Season not found" body="This programme is not in the library." />
      </Screen>
    );
  }
  const locked = seasonLocked(season.id, isPremium);
  const dated = Boolean(season.startDate && season.endDate);
  const days = dated ? sundays.filter((sunday) => sunday.date >= season.startDate && sunday.date <= season.endDate) : [];
  const access = family?.contentAccess ?? 'age-matched';
  return (
    <Reader
      kicker={dated ? `${season.startDate} – ${season.endDate}` : `Ages ${season.ageGroup ?? ageBand}`}
      title={season.title}
      body={season.body}
      locked={locked}
      meta={{ cccRefs: season.cccRefs, sources: season.sources, status: season.reviewStatus }}
    >
      <AppText variant="small">
        Theme recorded in the library: {season.theme}. {reviewLabel(season.reviewStatus)}
      </AppText>
      {!locked
        ? days.map((sunday) => (
            <Card key={sunday.id} onPress={() => router.push({ pathname: '/plan', params: { date: sunday.date } })}>
              <AppText variant="heading">{sunday.title}</AppText>
              <AppText variant="small">{formatLong(sunday.date)}</AppText>
            </Card>
          ))
        : null}
      {!locked && dated
        ? preferAgeItems(monthlyChallenges, ageBand, access, (item) => `${item.year}-${item.month}`)
            .filter((item) => {
              const key = `${item.year}-${String(item.month).padStart(2, '0')}`;
              return key >= season.startDate.slice(0, 7) && key <= season.endDate.slice(0, 7);
            })
            .map((item) => (
              <Card key={item.id} onPress={() => router.push({ pathname: '/monthly/[id]', params: { id: item.id } })}>
                <AppText variant="heading">{item.title}</AppText>
              </Card>
            ))
        : null}
    </Reader>
  );
}
