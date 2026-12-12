import { MaterialCommunityIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';
import { addDays } from '../../calendar/litCal';
import { upcoming, type PersonalDate } from '../../calendar/personalDates';
import { SanctuaryArt } from '../../components/Sanctuary';
import { AppText, Banner, Button, Card, Pill, Screen, WordChip } from '../../components/ui';
import { planSource, resolveCycle } from '../../content/catalog';
import { zeroPrepFor } from '../../features/logic';
import { useT } from '../../i18n/useT';
import { AGE_LABELS } from '../../logic/age';
import { formatLong, localIso } from '../../logic/dates';
import { activeChild, familyYear } from '../../logic/family';
import { buildDayPlan } from '../../logic/plan';
import { yearOfGraceDay } from '../../logic/yearOfGrace';
import { litToday, SANCTUARY_COPY, sanctuaryBays, visibleLights } from '../../logic/sanctuary';
import { listenFor } from '../../mass/listen';
import { massForDate } from '../../mass/today';
import { COLOUR_HEX, SEASON_NAMES } from '../../mass/view';
import { useFamily } from '../../state/FamilyContext';
import { useSanctuary } from '../../state/sanctuaryStore';
import { useTheme } from '../../theme/ThemeContext';

function greeting(): string {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
}

/** Home: an editorial, image-free front page. */
export default function HomeScreen() {
  const { family, ageBand } = useFamily();
  const { palette } = useTheme();
  const t = useT();
  const today = localIso();
  const date = family?.previewDate ?? today;
  const cycle = resolveCycle(family ? familyYear(family) : 'auto', date);
  const plan = useMemo(() => buildDayPlan(date, ageBand, planSource(cycle)), [date, ageBand, cycle]);
  const mass = useMemo(() => massForDate(date), [date]);
  const listen = useMemo(() => listenFor(mass.date, mass.day.season), [mass]);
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
  const ribbon = COLOUR_HEX[colour] ?? COLOUR_HEX.green;
  const manyBays = sanctuaryBays(sanctuary).length > 1;

  const kid = ageBand === '2-4' || ageBand === '5-7';
  const special = onThisDay[0] ?? null;
  return (
    <Screen>
      {/* 1. Today in the Church */}
      <View style={{ gap: 8, marginTop: 6 }}>
        <AppText variant="label">{formatLong(date)}</AppText>
        <AppText variant="display">{greeting()}</AppText>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
          <Pill dot={ribbon} label={SEASON_NAMES[mass.day.season] + ' · Year ' + mass.cycle} />
          <Pill label={childName + ' · ' + AGE_LABELS[ageBand]} />
        </View>
      </View>
      {family.previewDate ? <Banner tone="gold" text={'Previewing ' + formatLong(family.previewDate) + '. The device date is ' + formatLong(today) + '.'} /> : null}
      {/* 2. Mass */}
      <Card style={{ padding: 0, overflow: 'hidden' }}>
        <View style={{ height: 6, backgroundColor: ribbon }} accessibilityLabel={'Liturgical colour ' + colour} />
        <View style={{ padding: 20, gap: 8 }}>
          <AppText variant="label">{mass.date === date ? 'Mass today' : 'This Sunday'} · {formatLong(mass.date)}</AppText>
          <AppText variant="title">{mass.main?.name ?? 'Sunday'}</AppText>
          <AppText variant="small">{listen.theme}</AppText>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 2, alignItems: 'center' }}>
            <AppText variant="small" color={palette.ink} style={{ fontWeight: '600' }}>Listen for</AppText>
            {listen.words.map((w) => (
              <WordChip key={w} label={w} />
            ))}
          </View>
          <View style={{ marginTop: 8 }}>
            <Button label="Follow the Mass" icon="book-outline" onPress={() => router.push('/mass-follow')} />
          </View>
        </View>
      </Card>
      {/* 3. Today's family moment */}
      <Card onPress={() => router.push('/faith-plan')} accessibilityLabel={t('faith_plan')}>
        <AppText variant="label">{t('faith_plan')}</AppText>
        <AppText variant="heading">{plan.prompt ? plan.prompt.title : t('home_open_plan')}</AppText>
        <AppText variant="small">{plan.season ? plan.season.season + ' · ' + plan.season.theme : t('plan_short')}</AppText>
        {zero ? <AppText variant="small" color={palette.ink}>{t('zero_title') + ' · ' + zero.card.ref}</AppText> : null}
        {special ? <AppText variant="small" color={palette.ink}>{(special.date === date ? 'On this day: ' : 'Tomorrow: ') + special.item.title}</AppText> : null}
      </Card>
      {/* 4. Quiet shortcuts */}
      <View style={{ flexDirection: 'row', gap: 12 }}>
        <HomeTile icon="book-cross" title="Pray" line={kid ? 'Prayers to say together' : 'Prayers for every moment'} onPress={() => router.push('/(tabs)/prayers')} />
        {kid ? (
          <HomeTile icon="palette-outline" title="Colour" line="Quiet Pages" onPress={() => router.push('/quiet-pages')} />
        ) : (
          <HomeTile icon="book-open-variant" title="Learn" line="Stories, saints, quizzes" onPress={() => router.push('/(tabs)/games')} />
        )}
      </View>
      {/* 5. Sanctuary */}
      <Card onPress={() => router.push(yearOfGraceDay(date) ? '/capsule' : '/sanctuary')} accessibilityLabel={SANCTUARY_COPY.title}>
        <AppText variant="label">{yearOfGraceDay(date) ? 'Year of Grace' : SANCTUARY_COPY.title}</AppText>
        <SanctuaryArt lit={visibleLights(sanctuary)} height={110} />
        <AppText variant="small">{yearOfGraceDay(date) ? 'Look back together at the prayers of this year' : litToday(sanctuary, today) ? SANCTUARY_COPY.done : SANCTUARY_COPY.line}</AppText>
        {manyBays ? <AppText variant="small">Swipe through every chapel inside.</AppText> : null}
      </Card>
    </Screen>
  );
}

function HomeTile({ icon, title, line, onPress }: { icon: keyof typeof MaterialCommunityIcons.glyphMap; title: string; line: string; onPress: () => void }) {
  const { palette } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      onPress={onPress}
      style={({ pressed }) => ({
        flex: 1,
        minHeight: 112,
        backgroundColor: palette.surface,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: palette.line,
        padding: 16,
        gap: 10,
        justifyContent: 'space-between',
        opacity: pressed ? 0.92 : 1,
      })}
    >
      <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: palette.goldSoft, alignItems: 'center', justifyContent: 'center' }}>
        <MaterialCommunityIcons name={icon} size={22} color={palette.gold} />
      </View>
      <View style={{ gap: 2 }}>
        <AppText variant="heading">{title}</AppText>
        <AppText variant="small">{line}</AppText>
      </View>
    </Pressable>
  );
}
