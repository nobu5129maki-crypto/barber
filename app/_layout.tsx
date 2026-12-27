import { useFonts } from 'expo-font';
import { Redirect, Stack, useSegments } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';

import { AppDataProvider } from '@/contexts/AppDataContext';
import { AuthProvider, useAuth } from '@/contexts/AuthContext';
import { AppTheme } from '@/constants/theme';

export { ErrorBoundary } from 'expo-router';

export const unstable_settings = {
  anchor: '(tabs)',
};

SplashScreen.preventAutoHideAsync();

const headerOptions = {
  headerStyle: { backgroundColor: AppTheme.colors.background },
  headerTintColor: AppTheme.colors.primary,
  headerTitleStyle: { fontSize: 20, fontWeight: '600' as const },
  headerShadowVisible: false,
  contentStyle: { backgroundColor: AppTheme.colors.background },
};

function AuthGate({ children }: { children: React.ReactNode }) {
  const { ready, authenticated } = useAuth();
  const segments = useSegments();
  const onLogin = segments[0] === 'login';

  if (!ready) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', backgroundColor: AppTheme.colors.background }}>
        <ActivityIndicator size="large" color={AppTheme.colors.primary} />
      </View>
    );
  }
  if (!authenticated && !onLogin) return <Redirect href="/login" />;
  if (authenticated && onLogin) return <Redirect href="/(tabs)" />;
  return <>{children}</>;
}

function RootNavigator() {
  return (
    <AuthGate>
      <StatusBar style="dark" />
      <Stack screenOptions={headerOptions}>
        <Stack.Screen name="login" options={{ headerShown: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="record" options={{ title: '散髪を記録', presentation: 'card' }} />
        <Stack.Screen name="current" options={{ title: 'いまの髪型', presentation: 'card' }} />
        <Stack.Screen name="compare" options={{ title: '写真を比較' }} />
        <Stack.Screen name="+not-found" />
      </Stack>
    </AuthGate>
  );
}

export default function RootLayout() {
  const [loaded, error] = useFonts({
    SpaceMono: require('../assets/fonts/SpaceMono-Regular.ttf'),
  });

  useEffect(() => {
    if (error) throw error;
  }, [error]);

  useEffect(() => {
    if (loaded) {
      SplashScreen.hideAsync();
    }
  }, [loaded]);

  if (!loaded) {
    return null;
  }

  return (
    <AuthProvider>
      <AppDataProvider>
        <RootNavigator />
      </AppDataProvider>
    </AuthProvider>
  );
}