import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import type { ReactNode } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useT } from '../../i18n/useT';
import { useTheme } from '../../theme/ThemeContext';

export default function TabLayout() {
  const insets = useSafeAreaInsets();
  const { palette } = useTheme();
  const t = useT();
  const tint = (color: unknown) => (typeof color === 'string' ? color : palette.ink);
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: palette.ink,
        tabBarInactiveTintColor: palette.muted,
        tabBarStyle: {
          backgroundColor: palette.surface,
          borderTopColor: palette.line,
          borderTopWidth: 1,
          height: 66 + insets.bottom,
          paddingBottom: Math.max(insets.bottom, 8),
          paddingTop: 8,
          shadowColor: palette.shadow,
          shadowOpacity: 0.05,
          shadowRadius: 12,
          shadowOffset: { width: 0, height: -2 },
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600', letterSpacing: 0.2 },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: t('tab_home'),
          tabBarIcon: ({ color, size, focused }) => <TabIcon focused={focused} accent={palette.accent}><Ionicons name="home" color={tint(color)} size={size - 2} /></TabIcon>,
        }}
      />
      <Tabs.Screen
        name="mass"
        options={{
          title: 'Mass',
          tabBarIcon: ({ color, size, focused }) => <TabIcon focused={focused} accent={palette.accent}><MaterialCommunityIcons name="church" color={tint(color)} size={size - 2} /></TabIcon>,
        }}
      />
      <Tabs.Screen
        name="prayers"
        options={{
          title: t('tab_prayers'),
          tabBarIcon: ({ color, size, focused }) => <TabIcon focused={focused} accent={palette.accent}><MaterialCommunityIcons name="hands-pray" color={tint(color)} size={size - 2} /></TabIcon>,
        }}
      />
      <Tabs.Screen
        name="games"
        options={{
          title: t('tab_games'),
          tabBarIcon: ({ color, size, focused }) => <TabIcon focused={focused} accent={palette.accent}><Ionicons name="game-controller" color={tint(color)} size={size - 2} /></TabIcon>,
        }}
      />
      <Tabs.Screen
        name="more"
        options={{
          title: t('tab_more'),
          tabBarIcon: ({ color, size, focused }) => <TabIcon focused={focused} accent={palette.accent}><Ionicons name="ellipsis-horizontal" color={tint(color)} size={size - 2} /></TabIcon>,
        }}
      />
      <Tabs.Screen name="resources" options={{ title: 'Resources', tabBarButton: () => null, tabBarItemStyle: { display: 'none' } }} />
      <Tabs.Screen name="discover" options={{ title: 'Search', tabBarButton: () => null, tabBarItemStyle: { display: 'none' } }} />
      <Tabs.Screen name="calendar" options={{ title: 'Calendar', tabBarButton: () => null, tabBarItemStyle: { display: 'none' } }} />
      <Tabs.Screen name="family" options={{ title: 'Family', tabBarButton: () => null, tabBarItemStyle: { display: 'none' } }} />
      <Tabs.Screen name="parent" options={{ title: 'Parent Tips', tabBarButton: () => null, tabBarItemStyle: { display: 'none' } }} />
    </Tabs>
  );
}

/** Tab icon with a small antique-gold mark above the active tab. */
function TabIcon({ focused, accent, children }: { focused: boolean; accent: string; children: ReactNode }) {
  return (
    <View style={{ alignItems: 'center', gap: 3 }}>
      <View style={{ width: 18, height: 2.5, borderRadius: 2, backgroundColor: focused ? accent : 'transparent', marginTop: -6, marginBottom: 2 }} />
      {children}
    </View>
  );
}
