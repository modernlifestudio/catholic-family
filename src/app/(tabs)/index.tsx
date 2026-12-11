import { MaterialCommunityIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';
import { addDays } from '../../calendar/litCal';
import { upcoming, type PersonalDate } from '../../calendar/personalDates';
import { ChildSwitcher } from '../../components/ChildSwitcher';
import { SanctuaryArt } from '../../components/Sanctuary';
import { AppText, Banner, Button, Card, Logo, Screen, useFontsReady } from '../../components/ui';
import { planSource, resolveCycle } from '../../content/catalog';
import { zeroPrepFor } from '../../features/logic';
import { useT } from '../../i18n/useT';
import { AGE_LABELS } from '../../logic/age';
import { formatLong, localIso } from '../../logic/dates';
import { activeChild, familyYear } from '../../logic/family';
import { buildDayPlan } from '../../logic/plan';
import { yearOfGraceDay } from '../../logic/yearOfGrace';
import { litToday, SANCTUARY_COPY, visibleLights } from '../../logic/sanctuary';
import { massForDate } from '../../mass/today';
import { COLOUR_HEX, SEASON_NAMES } from '../../mass/view';
import { useFamily } from '../../state/FamilyContext';
import { useSanctuary } from '../../state/sanctuaryStore';
import { tiles } from '../../theme/tokens';

export default function HomeScreen() {
  const fonts = useFontsReady();
  const { family, ageBand } = useFamily();
  const t = useT();
  const today = localIso();
  const date = family?.previewDate ?? today;
  const cycle = resolveCycle(family ? familyYear(family) : 'auto', date);
  const plan = useMemo(() => buildDayPlan(date, ageBand, planSource(cycle)), [date, ageBand, cycle]);
  const mass = useMemo(() => massForDate(date), [date]);
  const { state: sanctuary } = useSanctuary();
  const [dates, setDates] = useState<PersonalDate[]>([]);
  useEffect(() => {
    AsyncStorage.getItem('catholic-family-personal-dates-v1')
      .then((raw) => raw && setDates(JSON.parse(raw) as PersonalDate[]))
      .catch(() => undefined);
  }, []);
  if (!family) return null;
  const child = activeChild(family);
  const childName = child?.displayName ?? t('everyone');
  const onThisDay = upcoming(dates, date, 10).filter((d) => d.date === date || d.date === addDays(date, 1));
  const zero = zeroPrepFor(date);
  const colour = mass.main?.colour ?? 'green';

  return (
    <Screen>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <Logo size={42} />
        <View style={{ flex: 1 }}>
          <AppText variant="heading" style={{ fontFamily: fonts.display, fontSize: 21, lineHeight: 26 }}>
            Catholic Family
          </AppText>
          <AppText variant="small">
            {childName} · {AGE_LABELS[ageBand]}
          </AppText>
        </View>
      </View>
      <ChildSwitcher />
      {family.previewDate ? <Banner tone="gold" text={'Previewing ' + formatLong(family.previewDate) + '. The device date is ' + formatLong(today) + '.'} /> : null}

      <Card onPress={() => router.push('/(tabs)/mass')}>
        <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
          <View accessibilityLabel={'Liturgical colour ' + colour} style={{ width: 14, alignSelf: 'stretch', borderRadius: 7, backgroundColor: COLOUR_HEX[colour] ?? COLOUR_HEX.green }} />
          <View style={{ flex: 1, gap: 2 }}>
            <AppText variant="label">{mass.date === date ? 'Mass today' : 'Mass this Sunday'}</AppText>
            <AppText variant="heading">{mass.main?.name ?? 'Sunday'}</AppText>
            <AppText variant="small">
              {SEASON_NAMES[mass.day.season]} · Year {mass.cycle}
            </AppText>
          </View>
        </View>
        <View style={{ marginTop: 10 }}>
          <Button label="Follow the Mass" onPress={() => router.push('/mass-follow')} />
        </View>
      </Card>

      <Card onPress={() => router.push('/faith-plan')}>
        <AppText variant="label">{t('faith_plan')} · {formatLong(plan.date)}</AppText>
        <AppText variant="heading">{plan.prompt ? plan.prompt.title : t('home_open_plan')}</AppText>
        <AppText variant="small">{plan.season ? plan.season.season + ' · ' + plan.season.theme : t('plan_short')}</AppText>
      </Card>
      {zero ? <Button label={t('zero_title') + ' · ' + zero.card.ref} tone="ghost" onPress={() => router.push('/advent-lent')} /> : null}

      {onThisDay.map(({ item, date: d }) => (
        <Card key={item.id} onPress={() => router.push('/personal-dates')}>
          <AppText variant="label">{d === date ? 'On this day' : 'Tomorrow'}</AppText>
          <AppText variant="heading">{item.title}</AppText>
        </Card>
      ))}
      {yearOfGraceDay(date) ? (
        <Card onPress={() => router.push('/capsule')}>
          <AppText variant="label">Year of Grace</AppText>
          <AppText variant="heading">Look back together at the prayers of this year</AppText>
        </Card>
      ) : null}

      <Card onPress={() => router.push('/sanctuary')}>
        <SanctuaryArt lit={visibleLights(sanctuary)} height={130} />
        <AppText variant="small">{litToday(sanctuary, today) ? SANCTUARY_COPY.done : SANCTUARY_COPY.line}</AppText>
      </Card>

      <View style={{ flexDirection: 'row', gap: 12 }}>
        <HomeTile color={tiles.prayers} icon="hands-pray" title="Quick prayer" onPress={() => router.push('/(tabs)/prayers')} />
        <HomeTile color={tiles.games} icon="palette-outline" title="Quiet Pages" onPress={() => router.push('/quiet-pages')} />
      </View>
    </Screen>
  );
}

function HomeTile({ color, icon, title, onPress }: { color: string; icon: keyof typeof MaterialCommunityIcons.glyphMap; title: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      onPress={onPress}
      style={({ pressed }) => ({ flex: 1, minHeight: 96, backgroundColor: color, borderRadius: 22, padding: 14, justifyContent: 'space-between', opacity: pressed ? 0.92 : 1 })}
    >
      <MaterialCommunityIcons name={icon} size={26} color="#ffffff" />
      <AppText variant="heading" color="#ffffff" style={{ fontSize: 17, lineHeight: 22 }}>
        {title}
      </AppText>
    </Pressable>
  );
}
