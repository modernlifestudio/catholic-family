import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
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
          height: 64 + insets.bottom,
          paddingBottom: Math.max(insets.bottom, 8),
          paddingTop: 6,
        },
        tabBarLabelStyle: { fontSize: 11 },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: t('tab_home'),
          tabBarIcon: ({ color, size }) => <Ionicons name="home" color={tint(color)} size={size} />,
        }}
      />
      <Tabs.Screen
        name="mass"
        options={{
          title: 'Mass',
          tabBarIcon: ({ color, size }) => <MaterialCommunityIcons name="church" color={tint(color)} size={size} />,
        }}
      />
      <Tabs.Screen
        name="prayers"
        options={{
          title: t('tab_prayers'),
          tabBarIcon: ({ color, size }) => <MaterialCommunityIcons name="hands-pray" color={tint(color)} size={size} />,
        }}
      />
      <Tabs.Screen
        name="games"
        options={{
          title: t('tab_games'),
          tabBarIcon: ({ color, size }) => <Ionicons name="game-controller" color={tint(color)} size={size} />,
        }}
      />
      <Tabs.Screen
        name="more"
        options={{
          title: t('tab_more'),
          tabBarIcon: ({ color, size }) => <Ionicons name="ellipsis-horizontal" color={tint(color)} size={size} />,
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
