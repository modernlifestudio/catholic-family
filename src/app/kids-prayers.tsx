import { router } from 'expo-router';
import { Pressable, View } from 'react-native';
import { AppText, LockDot, Screen } from '../components/ui';
import { AGE_LABELS } from '../logic/age';
import { kidsPrayersFor } from '../logic/kidsPrayers';
import { prayerLocked } from '../logic/premium';
import { useFamily } from '../state/FamilyContext';
import { useToday } from '../state/useToday';
import { useTheme } from '../theme/ThemeContext';

export default function KidsPrayers() {
  const { ageBand, isPremium } = useFamily();
  const { palette } = useTheme();
  const today = useToday();
  const list = kidsPrayersFor(ageBand, today.prayerId);
  return (
    <Screen back title="Kids Prayers" kicker={AGE_LABELS[ageBand]}>
      {list.map((p) => {
        const locked = prayerLocked(p.id, isPremium, today.prayerId);
        const isToday = p.id === today.prayerId;
        return (
          <Pressable
            key={p.id}
            testID={'kids-prayer-' + p.id}
            accessibilityRole="button"
            accessibilityLabel={p.title + (locked ? ', Premium' : '')}
            onPress={() => router.push({ pathname: '/prayer/[id]', params: { id: p.id } })}
            style={({ pressed }) => ({ minHeight: 72, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 18, paddingVertical: 14, borderRadius: 20, borderWidth: 1, borderColor: isToday ? palette.gold : palette.line, backgroundColor: pressed ? palette.surfaceAlt : palette.surface })}
          >
            <View style={{ flex: 1, gap: 2 }}>
              {isToday ? <AppText variant="label">Today</AppText> : null}
              <AppText variant="heading" style={{ fontSize: 20 }}>{p.title}</AppText>
            </View>
            {locked ? <LockDot /> : null}
          </Pressable>
        );
      })}
    </Screen>
  );
}
