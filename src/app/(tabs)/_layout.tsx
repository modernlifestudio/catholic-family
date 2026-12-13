import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import type { ReactNode } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../theme/ThemeContext';
import { fontScale } from '../../theme/tokens';

/** Build 18: four tabs, one clear job each: Today · Pray · Stories & Play · More. Mass opens from Today. */
export default function TabLayout() {
  const insets = useSafeAreaInsets();
  const { palette } = useTheme();
  const tint = (color: unknown) => (typeof color === 'string' ? color : palette.ink);
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: palette.ink,
        tabBarInactiveTintColor: palette.muted,
        tabBarAllowFontScaling: true,
        tabBarStyle: {
          backgroundColor: palette.surface,
          borderTopColor: palette.line,
          borderTopWidth: 1,
          minHeight: 64 + insets.bottom,
          paddingBottom: Math.max(insets.bottom, 8),
          paddingTop: 6,
        },
        tabBarLabelStyle: { fontSize: 12, fontFamily: 'SourceSans3_600SemiBold', letterSpacing: 0.1 },
        tabBarLabelPosition: 'below-icon',
        tabBarItemStyle: { minHeight: 48 },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Today',
          tabBarAccessibilityLabel: 'Today',
          tabBarIcon: ({ color, size, focused }) => <TabIcon focused={focused} accent={palette.accent}><Ionicons name="sunny-outline" color={tint(color)} size={size - 2} /></TabIcon>,
        }}
      />
      <Tabs.Screen
        name="prayers"
        options={{
          title: 'Pray',
          tabBarAccessibilityLabel: 'Pray',
          tabBarIcon: ({ color, size, focused }) => <TabIcon focused={focused} accent={palette.accent}><MaterialCommunityIcons name="hands-pray" color={tint(color)} size={size - 2} /></TabIcon>,
        }}
      />
      <Tabs.Screen
        name="mass"
        options={{
          href: null,
          title: 'Mass',
          tabBarAccessibilityLabel: 'Mass',
          tabBarIcon: ({ color, size, focused }) => <TabIcon focused={focused} accent={palette.accent}><MaterialCommunityIcons name="church" color={tint(color)} size={size - 2} /></TabIcon>,
        }}
      />
      <Tabs.Screen
        name="games"
        options={{
          title: 'Stories & Play',
          tabBarAccessibilityLabel: 'Stories and Play',
          tabBarIcon: ({ color, size, focused }) => <TabIcon focused={focused} accent={palette.accent}><Ionicons name="extension-puzzle-outline" color={tint(color)} size={size - 2} /></TabIcon>,
        }}
      />
      <Tabs.Screen
        name="more"
        options={{
          title: 'More',
          tabBarAccessibilityLabel: 'More',
          tabBarIcon: ({ color, size, focused }) => <TabIcon focused={focused} accent={palette.accent}><Ionicons name="menu-outline" color={tint(color)} size={size - 2} /></TabIcon>,
        }}
      />
    </Tabs>
  );
}

/** Tab icon with a small antique-gold mark above the active tab. */
function TabIcon({ focused, accent, children }: { focused: boolean; accent: string; children: ReactNode }) {
  return (
    <View style={{ alignItems: 'center', gap: 3 }}>
      <View style={{ width: 18, height: 3, borderRadius: 2, backgroundColor: focused ? accent : 'transparent', marginBottom: 1 }} />
      {children}
    </View>
  );
}

export const TAB_LABEL_SCALE = fontScale.control;
