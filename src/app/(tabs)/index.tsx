import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useMemo } from 'react';
import { Image, Pressable, View } from 'react-native';
import { ChildSwitcher } from '../../components/ChildSwitcher';
import { AppText, Banner, Card, Logo, Screen, useFontsReady } from '../../components/ui';
import { planSource, resolveCycle } from '../../content/catalog';
import { activeChild, familyYear } from '../../logic/family';
import { buildDayPlan } from '../../logic/plan';
import { formatLong, localIso } from '../../logic/dates';
import { useT } from '../../i18n/useT';
import { zeroPrepFor } from '../../features/logic';
import { useFamily } from '../../state/FamilyContext';
import { art } from '../../theme/art';
import { colors, tiles } from '../../theme/tokens';

export default function HomeScreen() {
  const fonts = useFontsReady();
  const { family, ageBand } = useFamily();
  const t = useT();
  const today = localIso();
  const date = family?.previewDate ?? today;
  const cycle = resolveCycle(family ? familyYear(family) : 'auto', date);
  const plan = useMemo(() => buildDayPlan(date, ageBand, planSource(cycle)), [date, ageBand, cycle]);
  const child = family ? activeChild(family) : null;
  const childName = child?.displayName ?? (family ? t('everyone') : '');
  const saintId = plan.saintIds[0] ?? plan.weekSaintId;

  if (!family) return null;

  return (
    <Screen>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <Logo size={46} />
        <View style={{ flex: 1 }}>
          <AppText variant="heading" style={{ fontFamily: fonts.display, fontSize: 22, lineHeight: 28 }}>
            Catholic Family
          </AppText>
          <AppText variant="small">
            {childName} · {t('home_ages')} {ageBand}
          </AppText>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="More"
          onPress={() => router.push('/(tabs)/more')}
          style={{
            width: 44,
            height: 44,
            borderRadius: 22,
            backgroundColor: colors.surface,
            alignItems: 'center',
            justifyContent: 'center',
            borderWidth: 1,
            borderColor: colors.line,
          }}
        >
          <Ionicons name="menu" size={22} color={colors.ink} />
        </Pressable>
      </View>

      <View style={{ borderRadius: 28, overflow: 'hidden', height: 228 }}>
        <Image
          source={art.hero}
          accessibilityLabel="A family watching the sun set over a church"
          style={{ width: '100%', height: 228 }}
          resizeMode="cover"
        />
        <View
          pointerEvents="none"
          style={{
            position: 'absolute',
            left: 16,
            right: 16,
            top: 28,
            alignItems: 'center',
          }}
        >
          <AppText
            style={{
              fontFamily: fonts.script,
              fontSize: 36,
              lineHeight: 40,
              color: '#fffef8',
              textAlign: 'center',
              textShadowColor: 'rgba(27, 42, 74, 0.55)',
              textShadowOffset: { width: 0, height: 2 },
              textShadowRadius: 10,
            }}
          >
            {t('home_growing')}
          </AppText>
          <MaterialCommunityIcons name="heart" size={16} color="#fffef8" style={{ marginTop: 2 }} />
        </View>
      </View>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
        <HomeTile
          color={tiles.games}
          icon="gamepad-variant"
          title={t('home_games')}
          subtitle={t('home_games_sub')}
          onPress={() => router.push('/(tabs)/games')}
        />
        <HomeTile
          color={tiles.prayers}
          icon="hands-pray"
          title={t('home_prayers')}
          subtitle={t('home_prayers_sub')}
          onPress={() => router.push('/(tabs)/prayers')}
        />
        <HomeTile
          color={tiles.printables}
          icon="printer"
          title={t('home_print')}
          subtitle={t('home_print_sub')}
          onPress={() => router.push('/library/printables')}
        />
        <HomeTile
          color={tiles.saint}
          icon="church"
          title={t('home_saint')}
          subtitle={t('home_saint_sub')}
          onPress={() =>
            saintId
              ? router.push({ pathname: '/saint/[id]', params: { id: saintId, ofDay: '1' } })
              : router.push('/library/saints')
          }
        />
        <HomeTile
          color={tiles.calendar}
          icon="calendar-month"
          title={t('home_calendar')}
          subtitle={t('home_calendar_sub')}
          onPress={() => router.push('/(tabs)/calendar')}
        />
        <HomeTile
          color={tiles.parent}
          icon="heart"
          title={t('home_parent')}
          subtitle={t('home_parent_sub')}
          onPress={() => router.push('/(tabs)/parent')}
        />
      </View>

      {family.previewDate ? (
        <Banner tone="gold" text={`Previewing ${formatLong(family.previewDate)}. The device date is ${formatLong(today)}.`} />
      ) : null}
      {plan.notice ? <Banner text={plan.notice} /> : null}

      <Card onPress={() => router.push('/faith-plan')}>
        <AppText variant="label">{t('faith_plan')}</AppText>
        <AppText variant="heading">{plan.prompt ? plan.prompt.title : t('home_open_plan')}</AppText>
        <AppText variant="small">{t('plan_short')} · {t('plan_long')}</AppText>
      </Card>
      {zeroPrepFor(date) ? (
        <Card onPress={() => router.push('/advent-lent')}>
          <AppText variant="label">{t('zero_title')}</AppText>
          <AppText variant="heading">{zeroPrepFor(date)?.card.ref}</AppText>
          <AppText variant="small">5 minutes · nothing to prepare</AppText>
        </Card>
      ) : null}
      <Card onPress={() => router.push({ pathname: '/plan', params: { date: plan.date } })}>
        <AppText variant="label">
          {t('home_today')} · {t('home_cycle')} {cycle}
        </AppText>
        <AppText variant="heading">{plan.season ? `${plan.season.season} · ${plan.season.theme}` : t('home_open_plan')}</AppText>
        <AppText variant="small">
          {formatLong(plan.date)}
          {plan.virtue ? ` · ${plan.virtue.title}` : ''}
        </AppText>
      </Card>
      <ChildSwitcher />
    </Screen>
  );
}

function HomeTile({
  color,
  icon,
  title,
  subtitle,
  onPress,
}: {
  color: string;
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
  title: string;
  subtitle: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${title}. ${subtitle}`}
      onPress={onPress}
      style={({ pressed }) => ({
        width: '48%',
        flexGrow: 1,
        flexBasis: '46%',
        minHeight: 176,
        backgroundColor: color,
        borderRadius: 26,
        padding: 16,
        justifyContent: 'space-between',
        opacity: pressed ? 0.92 : 1,
      })}
    >
      <View
        style={{
          width: 46,
          height: 46,
          borderRadius: 16,
          backgroundColor: 'rgba(255,255,255,0.22)',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <MaterialCommunityIcons name={icon} size={26} color="#ffffff" />
      </View>
      <View>
        <AppText variant="heading" color="#ffffff" style={{ fontSize: 18, lineHeight: 22 }}>
          {title}
        </AppText>
        <AppText variant="small" color="rgba(255,255,255,0.92)" style={{ marginTop: 4 }}>
          {subtitle}
        </AppText>
      </View>
    </Pressable>
  );
}
