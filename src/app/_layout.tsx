import {
  LibreBaskerville_400Regular,
  LibreBaskerville_400Regular_Italic,
  LibreBaskerville_700Bold,
} from '@expo-google-fonts/libre-baskerville';
import { GreatVibes_400Regular } from '@expo-google-fonts/great-vibes';
import {
  SourceSans3_400Regular,
  SourceSans3_600SemiBold,
  SourceSans3_700Bold,
} from '@expo-google-fonts/source-sans-3';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { Component, useEffect, type ReactNode } from 'react';
import { View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { RouteAgeGuard } from '../components/AgeGuard';
import { AppText, fallbackFonts, FontProvider } from '../components/ui';
import { FeatureProvider } from '../features/ParentGate';
import { FamilyProvider } from '../state/FamilyContext';
import { ThemeProvider, useTheme } from '../theme/ThemeContext';

SplashScreen.preventAutoHideAsync().catch(() => undefined);

const loadedFonts = {
  display: 'LibreBaskerville_700Bold',
  italic: 'LibreBaskerville_400Regular_Italic',
  script: 'GreatVibes_400Regular',
  body: 'SourceSans3_400Regular',
  medium: 'SourceSans3_600SemiBold',
  bold: 'SourceSans3_700Bold',
};

export default function RootLayout() {
  const [loaded, error] = useFonts({
    LibreBaskerville_400Regular,
    LibreBaskerville_400Regular_Italic,
    LibreBaskerville_700Bold,
    GreatVibes_400Regular,
    SourceSans3_400Regular,
    SourceSans3_600SemiBold,
    SourceSans3_700Bold,
  });

  useEffect(() => {
    if (loaded || error) SplashScreen.hideAsync().catch(() => undefined);
  }, [loaded, error]);

  if (!loaded && !error) return null;

  return (
    <SafeAreaProvider>
      <FontProvider value={loaded ? loadedFonts : fallbackFonts}>
        <FamilyProvider>
          <ThemeProvider>
            <FeatureProvider>
              <ThemedShell />
            </FeatureProvider>
          </ThemeProvider>
        </FamilyProvider>
      </FontProvider>
    </SafeAreaProvider>
  );
}

function ThemedShell() {
  const { palette, resolved } = useTheme();
  return (
    <>
      <StatusBar style={resolved === 'dark' ? 'light' : 'dark'} />
      <ErrorGuard background={palette.bg}>
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: palette.bg },
            animation: 'fade',
          }}
        />
        <RouteAgeGuard />
      </ErrorGuard>
    </>
  );
}

class ErrorGuard extends Component<{ children: ReactNode; background: string }, { message: string | null }> {
  state = { message: null as string | null };

  static getDerivedStateFromError(error: Error) {
    return { message: error.message || 'Something went wrong opening this screen.' };
  }

  render() {
    if (this.state.message) {
      return (
        <View style={{ flex: 1, backgroundColor: this.props.background, padding: 28, justifyContent: 'center', gap: 10 }}>
          <AppText variant="title">This screen could not open</AppText>
          <AppText>{this.state.message}</AppText>
          <AppText variant="small">Go back and try another item. The library on this device is unchanged.</AppText>
        </View>
      );
    }
    return this.props.children;
  }
}
