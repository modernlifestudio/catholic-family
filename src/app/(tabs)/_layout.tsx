import { Stack } from 'expo-router';
import { useTheme } from '../../theme/ThemeContext';

/**
 * Build 19: no tab bar. The app opens on a calm Entry Hub with two doors (Kids Space and
 * Parents Space); Pray, Play, Mass and More open as layered screens with a Back button.
 */
export default function HubLayout() {
  const { palette } = useTheme();
  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: palette.bg }, animation: 'slide_from_right' }} />;
}
