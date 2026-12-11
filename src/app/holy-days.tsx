import { router } from 'expo-router';
import { AppText, Card, Screen, SectionHeader } from '../components/ui';
import { HOLY_DAY_NOTE, holyDaysIn } from '../calendar/litCal';
import { calendarMeta, regionDays } from '../calendar/load';
import { formatLong, localIso } from '../logic/dates';

export default function HolyDaysScreen() {
  const year = Number(localIso().slice(0, 4));
  const meta = calendarMeta();
  const general = regionDays('general') ?? {};
  const years = meta.years.filter((y) => y >= year).slice(0, 2);
  return (
    <Screen back title="Holy Days" kicker="Church calendar 2026–2032">
      <AppText variant="small">{HOLY_DAY_NOTE}</AppText>
      {years.map((y) => (
        <Section key={y} title={String(y)} items={holyDaysIn(y, meta, general)} />
      ))}
      <Card onPress={() => router.push('/(tabs)/calendar')}>
        <AppText variant="heading">Open the full calendar</AppText>
      </Card>
      <Card onPress={() => router.push('/personal-dates')}>
        <AppText variant="heading">Our special dates</AppText>
      </Card>
    </Screen>
  );
}

function Section({ title, items }: { title: string; items: { date: string; id: string; name: string }[] }) {
  return (
    <>
      <SectionHeader title={title} />
      {items.map((item) => (
        <Card key={item.date + item.id}>
          <AppText variant="heading">{item.name}</AppText>
          <AppText variant="small">{formatLong(item.date)}</AppText>
        </Card>
      ))}
    </>
  );
}
