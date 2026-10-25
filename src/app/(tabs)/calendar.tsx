import { router } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';
import { AppText, Banner, Button, Card, Screen } from '../../components/ui';
import { calendarMeta, feastActivities, majorFeasts, monthlyChallenges, saints, seasons, sundays } from '../../content/catalog';
import { daysInMonth, formatLong, formatShort, localIso, monthDay, monthLabel, weekdayIndex } from '../../logic/dates';
import { monthlyLocked, seasonLocked } from '../../logic/premium';
import { useFamily } from '../../state/FamilyContext';
import { colors } from '../../theme/tokens';

export default function CalendarScreen() {
  const { isPremium, family } = useFamily();
  const today = family?.previewDate ?? localIso();
  const [cursor, setCursor] = useState(() => monthOf(today));
  useEffect(() => {
    setCursor(monthOf(today));
  }, [today]);
  const cells = useMemo(() => buildCells(cursor.year, cursor.month), [cursor]);
  const inMonth = (iso: string) => iso.startsWith(`${cursor.year}-${String(cursor.month).padStart(2, '0')}`);
  const monthSaints = saints.filter((saint) => saint.feastDate.startsWith(String(cursor.month).padStart(2, '0')));
  const monthSundays = sundays.filter((sunday) => inMonth(sunday.date));
  const monthMajor = majorFeasts.filter((feast) => inMonth(feast.date));

  const shift = (delta: number) => {
    const date = new Date(Date.UTC(cursor.year, cursor.month - 1 + delta, 1));
    setCursor({ year: date.getUTCFullYear(), month: date.getUTCMonth() + 1 });
  };

  return (
    <Screen title="Calendar" kicker={`${calendarMeta.liturgicalYear} · Year ${calendarMeta.sundayCycle}`}>
      <Banner text="Movable feasts in this library follow the USCCB calendar for 29 Nov 2026 – 21 Nov 2027. England & Wales holy days of obligation can differ. Fixed saint dates come from the roster and are not a full national calendar." />
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Button label="Earlier" tone="ghost" onPress={() => shift(-1)} />
        <AppText variant="heading">{monthLabel(cursor.year, cursor.month)}</AppText>
        <Button label="Later" tone="ghost" onPress={() => shift(1)} />
      </View>
      <View style={{ flexDirection: 'row' }}>
        {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((label, index) => (
          <AppText key={`${label}${index}`} variant="small" style={{ width: '14.28%', textAlign: 'center' }}>
            {label}
          </AppText>
        ))}
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
        {cells.map((cell, index) => {
          const marked = cell.iso ? hasMark(cell.iso) : false;
          const selected = cell.iso === today;
          return (
            <Pressable
              key={index}
              disabled={!cell.iso}
              accessibilityRole="button"
              accessibilityLabel={cell.iso ? formatLong(cell.iso) : 'Empty'}
              onPress={() => cell.iso && router.push({ pathname: '/plan', params: { date: cell.iso } })}
              style={{ width: '14.28%', minHeight: 44, alignItems: 'center', justifyContent: 'center' }}
            >
              <View
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 18,
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: selected ? colors.ink : 'transparent',
                }}
              >
                <AppText variant="small" color={selected ? '#F7F1E6' : colors.ink}>
                  {cell.day || ''}
                </AppText>
              </View>
              {marked ? <View style={{ width: 5, height: 5, borderRadius: 3, backgroundColor: colors.gold, marginTop: 2 }} /> : <View style={{ height: 7 }} />}
            </Pressable>
          );
        })}
      </View>

      <AppText variant="heading">Seasons in the library</AppText>
      {seasons.map((season) => (
        <Card key={season.id} onPress={() => router.push({ pathname: '/programme/[id]', params: { id: season.id } })}>
          <AppText variant="heading">{season.season}</AppText>
          <AppText variant="small">
            {formatShort(season.startDate)} – {formatShort(season.endDate)} · {season.theme}
          </AppText>
          {seasonLocked(season.id, isPremium) ? <AppText variant="label">Premium sample lock</AppText> : <AppText variant="label">Open sample</AppText>}
        </Card>
      ))}

      <AppText variant="heading">This month</AppText>
      {monthSundays.map((sunday) => (
        <Card key={sunday.id} onPress={() => router.push({ pathname: '/plan', params: { date: sunday.date } })}>
          <AppText variant="label">{sunday.season} · {sunday.color}</AppText>
          <AppText variant="heading">{sunday.title}</AppText>
          <AppText variant="small">{formatLong(sunday.date)} · Gospel {sunday.readings?.gospel}</AppText>
        </Card>
      ))}
      {monthMajor.map((feast) => (
        <Card key={feast.id}>
          <AppText variant="label">{feast.rank || 'Feast'}{feast.holy_day ? ' · marked holy day in this USCCB file' : ''}</AppText>
          <AppText variant="heading">{feast.title}</AppText>
          <AppText variant="small">{formatLong(feast.date)}</AppText>
        </Card>
      ))}
      {monthSaints.slice(0, 12).map((saint) => (
        <Card key={saint.id} onPress={() => router.push({ pathname: '/saint/[id]', params: { id: saint.id } })}>
          <AppText variant="heading">{saint.name}</AppText>
          <AppText variant="small">{saint.feastDate} · {saint.role}</AppText>
        </Card>
      ))}
      {monthSaints.length > 12 ? <AppText variant="small">{monthSaints.length - 12} more saints this month are in the Saints library.</AppText> : null}

      <AppText variant="heading">Feast-day activities</AppText>
      {feastActivities
        .filter((feast) => monthDay(feast.feastDate).startsWith(String(cursor.month).padStart(2, '0')) || feast.feastDate.startsWith(`${cursor.year}-${String(cursor.month).padStart(2, '0')}`))
        .map((feast) => (
          <Card key={feast.id} onPress={() => router.push({ pathname: '/feast/[id]', params: { id: feast.id } })}>
            <AppText variant="heading">{feast.title}</AppText>
            <AppText variant="small">{feast.feastDate}</AppText>
          </Card>
        ))}

      <AppText variant="heading">Monthly challenges</AppText>
      {monthlyChallenges.map((item) => (
        <Card key={item.id} onPress={() => router.push({ pathname: '/monthly/[id]', params: { id: item.id } })}>
          <AppText variant="heading">{item.title}</AppText>
          <AppText variant="small">
            {item.theme}
            {monthlyLocked(item.year, item.month, isPremium) ? ' · Premium' : ' · Sample open'}
          </AppText>
        </Card>
      ))}
    </Screen>
  );
}

function monthOf(iso: string): { year: number; month: number } {
  const [year, month] = iso.split('-').map(Number);
  return { year, month };
}

function buildCells(year: number, month: number): { day: number | null; iso: string | null }[] {
  const lead = weekdayIndex(`${year}-${String(month).padStart(2, '0')}-01`);
  const count = daysInMonth(year, month);
  const cells: { day: number | null; iso: string | null }[] = [];
  for (let index = 0; index < lead; index += 1) cells.push({ day: null, iso: null });
  for (let day = 1; day <= count; day += 1) {
    const iso = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    cells.push({ day, iso });
  }
  return cells;
}

function hasMark(iso: string): boolean {
  const md = monthDay(iso);
  return (
    saints.some((saint) => saint.feastDate === md) ||
    sundays.some((sunday) => sunday.date === iso) ||
    majorFeasts.some((feast) => feast.date === iso)
  );
}
