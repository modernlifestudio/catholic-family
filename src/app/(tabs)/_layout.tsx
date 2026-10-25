import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../../theme/tokens';

export default function TabLayout() {
  const insets = useSafeAreaInsets();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.ink,
        tabBarInactiveTintColor: '#8A7B6A',
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.line,
          height: 60 + insets.bottom,
          paddingBottom: Math.max(insets.bottom, 8),
          paddingTop: 6,
        },
        tabBarLabelStyle: { fontSize: 11 },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color, size }) => <Ionicons name="home-outline" color={typeof color === 'string' ? color : colors.ink} size={size} />,
        }}
      />
      <Tabs.Screen
        name="discover"
        options={{
          title: 'Discover',
          tabBarIcon: ({ color, size }) => <Ionicons name="compass-outline" color={typeof color === 'string' ? color : colors.ink} size={size} />,
        }}
      />
      <Tabs.Screen
        name="calendar"
        options={{
          title: 'Calendar',
          tabBarIcon: ({ color, size }) => <Ionicons name="calendar-outline" color={typeof color === 'string' ? color : colors.ink} size={size} />,
        }}
      />
      <Tabs.Screen
        name="family"
        options={{
          title: 'My Family',
          tabBarIcon: ({ color, size }) => <Ionicons name="people-outline" color={typeof color === 'string' ? color : colors.ink} size={size} />,
        }}
      />
      <Tabs.Screen
        name="parent"
        options={{
          title: 'Parent Hub',
          tabBarIcon: ({ color, size }) => <Ionicons name="book-outline" color={typeof color === 'string' ? color : colors.ink} size={size} />,
        }}
      />
    </Tabs>
  );
}
