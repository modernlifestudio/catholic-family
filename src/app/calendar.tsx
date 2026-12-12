import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppText, Banner, Button, Card, Screen, Segmented } from '../components/ui';
import { feastActivities, getSaint, majorFeasts, monthlyChallenges, planSource, resolveCycle, saints, seasons, sundays, yearByCycle } from '../content/catalog';
import { preferAgeItems } from '../logic/age';
import { daysInMonth, formatLong, formatShort, localIso, monthLabel, weekdayIndex } from '../logic/dates';
import { familyYear } from '../logic/family';
import { buildDayPlan } from '../logic/plan';
import { monthlyLocked, seasonLocked } from '../logic/premium';
import { displayFeastName } from '../logic/present';
import { useFamily } from '../state/FamilyContext';
import { calendarNote } from '../logic/uxWave1';
import { useTheme } from '../theme/ThemeContext';
import { touch } from '../theme/tokens';

type CalTab = 'day' | 'month' | 'season';

function IconButton({ icon, label, onPress }: { icon: keyof typeof Ionicons.glyphMap; label: string; onPress: () => void }) {
  const { palette } = useTheme();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={{ width: touch.min, height: touch.min, borderRadius: touch.min / 2, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: palette.line }}>
      <Ionicons name={icon} size={22} color={palette.ink} />
    </Pressable>
  );
}

export default function CalendarScreen() {
  const { isPremium, family, ageBand } = useFamily();
  const { palette } = useTheme();
  const params = useLocalSearchParams<{ tab?: string }>();
  const [tab, setTab] = useState<CalTab>(params.tab === 'month' || params.tab === 'season' ? params.tab : 'day');
  const today = family?.previewDate ?? localIso();
  const cycle = resolveCycle(family ? familyYear(family) : 'auto', today);
  const year = yearByCycle(cycle);
  const access = family?.contentAccess ?? 'age-matched';
  const [cursor, setCursor] = useState(() => monthOf(today));
  const [selected, setSelected] = useState(today);
  const [seenToday, setSeenToday] = useState(today);
  if (seenToday !== today) {
    setSeenToday(today);
    setCursor(monthOf(today));
    setSelected(today);
  }
  const cells = useMemo(() => buildCells(cursor.year, cursor.month), [cursor]);
  const inMonth = (iso: string) => iso.startsWith(`${cursor.year}-${String(cursor.month).padStart(2, '0')}`);
  const monthKey = `${cursor.year}-${String(cursor.month).padStart(2, '0')}`;
  const monthSaints = saints.filter((saint) => saint.feastDate.startsWith(String(cursor.month).padStart(2, '0')));
  const monthSundays = sundays.filter((sunday) => inMonth(sunday.date) && (sunday.yearCycle ?? cycle) === cycle);
  const monthMajor = majorFeasts.filter((feast) => inMonth(feast.date) && (feast.yearCycle ?? cycle) === cycle);
  const dateSeasons = seasons.filter((season) => !season.ageGroup && season.yearCycle === cycle && season.startDate);
  const ageSeasons = preferAgeItems(
    seasons.filter((season) => season.ageGroup),
    ageBand,
    access,
    (season) => season.season,
  );
  const monthFeasts = preferAgeItems(feastActivities, ageBand, access, (feast) => feast.feastId).filter((feast) =>
    feastTouchesMonth(feast, monthKey, cursor.month),
  );
  const monthChallenge = preferAgeItems(
    monthlyChallenges.filter((item) => item.year === cursor.year && item.month === cursor.month && (!item.yearCycle || item.yearCycle === cycle)),
    ageBand,
    access,
    (item) => `${item.year}-${item.month}`,
  );
  const detail = useMemo(() => buildDayPlan(selected, ageBand, planSource(cycle)), [selected, ageBand, cycle]);
  const daySaint = detail.saintIds[0] ? getSaint(detail.saintIds[0]) : null;

  const shift = (delta: number) => {
    const date = new Date(Date.UTC(cursor.year, cursor.month - 1 + delta, 1));
    setCursor({ year: date.getUTCFullYear(), month: date.getUTCMonth() + 1 });
  };

  return (
    <Screen back title="Liturgical Calendar" kicker={'Sunday cycle ' + cycle}>
      <Banner text={calendarNote(family?.country)} />
      <Card accessibilityLabel="Customs and Holy Days" onPress={() => router.push('/customs')}>
        <AppText variant="heading">Customs and Holy Days</AppText>
        <AppText variant="small">Holy Days of Obligation and home traditions for England & Wales, Scotland and Ireland</AppText>
      </Card>
      <Segmented
        options={[
          { id: 'day', label: 'Day' },
          { id: 'month', label: 'Month' },
          { id: 'season', label: 'Season' },
        ]}
        value={tab}
        onChange={setTab}
      />
      {tab === 'season' ? null : (
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <IconButton icon="chevron-back" label="Earlier month" onPress={() => shift(-1)} />
        <AppText variant="heading">{monthLabel(cursor.year, cursor.month)}</AppText>
        <IconButton icon="chevron-forward" label="Later month" onPress={() => shift(1)} />
      </View>
      )}
      {tab === 'day' ? (
      <>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Button label="Earlier" tone="ghost" onPress={() => shift(-1)} />
        <AppText variant="heading">{monthLabel(cursor.year, cursor.month)}</AppText>
        <Button label="Later" tone="ghost" onPress={() => shift(1)} />
      </View>
      <Button testID="calendar-today" label="Back to today" tone="secondary" onPress={() => { setCursor(monthOf(today)); setSelected(today); }} />
      <View style={{ flexDirection: 'row' }}>
        {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((label, index) => (
          <AppText key={`${label}${index}`} variant="small" style={{ width: '14.28%', textAlign: 'center' }}>
            {label}
          </AppText>
        ))}
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
        {cells.map((cell, index) => {
          const marked = cell.iso ? hasMark(cell.iso, cycle) : false;
          const on = cell.iso === selected;
          return (
            <Pressable
              key={index}
              disabled={!cell.iso}
              accessibilityRole="button"
              accessibilityLabel={cell.iso ? formatLong(cell.iso) : 'Empty'}
              onPress={() => cell.iso && setSelected(cell.iso)}
              style={{ width: '14.28%', minHeight: 48, alignItems: 'center', justifyContent: 'center' }}
            >
              <View
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 18,
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: on ? palette.selectedBg : 'transparent',
                }}
              >
                <AppText variant="small" color={on ? palette.selectedInk : palette.ink}>
                  {cell.day || ''}
                </AppText>
              </View>
              {marked ? <View style={{ width: 5, height: 5, borderRadius: 3, backgroundColor: palette.gold, marginTop: 2 }} /> : <View style={{ height: 7 }} />}
            </Pressable>
          );
        })}
      </View>

      <Card>
        <AppText variant="label">{formatLong(selected)}</AppText>
        {detail.mass ? (
          <>
            <AppText variant="heading">{detail.mass.title.replace(/^Mass Companion:\s*/i, '')}</AppText>
            <AppText variant="small">{detail.mass.scriptureRefs.join(' · ')}</AppText>
            <Button
              label="Mass readings"
              tone="secondary"
              onPress={() => router.push({ pathname: '/gospel/[id]', params: { id: detail.mass!.id } })}
            />
          </>
        ) : detail.sunday ? (
          <>
            <AppText variant="heading">{detail.sunday.title}</AppText>
            <AppText variant="small">Gospel {detail.sunday.readings?.gospel}</AppText>
          </>
        ) : (
          <AppText variant="heading">{detail.season ? detail.season.season : 'A day in the household plan'}</AppText>
        )}
        {daySaint ? (
          <Button
            label={daySaint.name}
            tone="secondary"
            onPress={() => router.push({ pathname: '/saint/[id]', params: { id: daySaint.id, ofDay: '1' } })}
          />
        ) : (
          <AppText variant="small">No saint is remembered on this day in the calendar.</AppText>
        )}
        {detail.virtue ? <AppText variant="small">Reflection · {detail.virtue.title}</AppText> : null}
        <Button label="Read the reflection" onPress={() => router.push({ pathname: '/plan', params: { date: selected } })} />
      </Card>
      </>
      ) : null}
      {tab === 'season' ? (
      <>
      <AppText variant="heading">Seasons in cycle {cycle}</AppText>
      {dateSeasons.map((season) => (
        <Card key={season.id} onPress={() => router.push({ pathname: '/programme/[id]', params: { id: season.id } })}>
          <AppText variant="heading">{season.title}</AppText>
          <AppText variant="small">
            {formatShort(season.startDate)} – {formatShort(season.endDate)} · {season.theme}
          </AppText>
          <AppText variant="small">{seasonLocked(season.id, isPremium, family?.ownedPacks ?? []) ? 'Part of the full library' : 'Open'}</AppText>
        </Card>
      ))}
      <AppText variant="heading">At home · ages {ageBand}</AppText>
      {ageSeasons.map((season) => (
        <Card key={season.id} onPress={() => router.push({ pathname: '/programme/[id]', params: { id: season.id } })}>
          <AppText variant="heading">{season.title}</AppText>
          <AppText variant="small">{season.theme}</AppText>
        </Card>
      ))}
      </>
      ) : null}
      {tab === 'month' ? (
      <>
      <AppText variant="heading">Sundays this month</AppText>
      {monthSundays.map((sunday) => (
        <Card key={sunday.id} onPress={() => setSelected(sunday.date)}>
          <AppText variant="label">{sunday.season}</AppText>
          <AppText variant="heading">{sunday.title}</AppText>
          <AppText variant="small">
            {formatLong(sunday.date)}
            {sunday.readings?.gospel ? ` · Gospel ${sunday.readings.gospel}` : ''}
          </AppText>
        </Card>
      ))}
      {monthMajor.map((feast) => (
        <Card key={feast.id} onPress={() => setSelected(feast.date)}>
          <AppText variant="label">{feast.rank || 'Feast'}</AppText>
          <AppText variant="heading">{feast.title}</AppText>
          <AppText variant="small">{formatLong(feast.date)}</AppText>
        </Card>
      ))}
      {monthSaints.slice(0, 8).map((saint) => (
        <Card key={saint.id} onPress={() => router.push({ pathname: '/saint/[id]', params: { id: saint.id } })}>
          <AppText variant="heading">{saint.name}</AppText>
          <AppText variant="small">{saint.role}</AppText>
        </Card>
      ))}

      <AppText variant="heading">Feast-day activities</AppText>
      {monthFeasts.length === 0 ? <AppText variant="small">No feast-day activity is dated in this month for this age.</AppText> : null}
      {monthFeasts.map((feast) => {
        const name = displayFeastName(feast.feastId, saints.find((saint) => saint.id === feast.feastId)?.name);
        return (
          <Card key={feast.id} onPress={() => router.push({ pathname: '/feast/[id]', params: { id: feast.id } })}>
            <AppText variant="heading">{name}</AppText>
            <AppText variant="small">{formatLong(feast.feastDate)}</AppText>
          </Card>
        );
      })}

      <AppText variant="heading">Monthly challenge</AppText>
      {monthChallenge.length === 0 ? <AppText variant="small">No monthly challenge is filed for this month in cycle {cycle}.</AppText> : null}
      {monthChallenge.map((item) => (
        <Card key={item.id} onPress={() => router.push({ pathname: '/monthly/[id]', params: { id: item.id } })}>
          <AppText variant="heading">{item.title}</AppText>
          <AppText variant="small">
            {item.theme}
            {monthlyLocked(item.year, item.month, isPremium) ? ' · Full library' : ''}
          </AppText>
        </Card>
      ))}
      </>
      ) : null}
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

function hasMark(iso: string, cycle: string): boolean {
  const md = iso.slice(5);
  return (
    saints.some((saint) => saint.feastDate === md) ||
    sundays.some((sunday) => sunday.date === iso && (sunday.yearCycle ?? cycle) === cycle) ||
    majorFeasts.some((feast) => feast.date === iso && (feast.yearCycle ?? cycle) === cycle)
  );
}

function feastTouchesMonth(feast: { feastDate: string; body: string }, monthKey: string, month: number): boolean {
  const mm = String(month).padStart(2, '0');
  if (feast.feastDate.startsWith(monthKey) || feast.feastDate.startsWith(`${mm}-`)) return true;
  const dates = feast.body.match(/\d{4}-\d{2}-\d{2}/g) ?? [];
  return dates.some((date) => date.startsWith(monthKey));
}
