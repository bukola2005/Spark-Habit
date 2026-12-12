import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { AuthProvider, useAuth } from '@/features/auth/AuthProvider';
import { fontFiles } from '@/theme/fonts';
import { colors } from '@/theme/tokens';

/**
 * Root layout: wraps every screen in the app.
 *
 * Expo Router turns files in src/app/ into routes:
 *   (tabs)/index.js    → "/"            (Today)
 *   habits/new.js      → "/habits/new"  (Add habit)
 *   welcome.js         → "/welcome"      (signed-out only)
 *   auth/callback.js   → where Google sends you back after sign-in
 * Folders in parentheses, like (tabs), group screens without adding to the URL.
 *
 * A Stack shows one screen on top of another, like a pile of cards.
 * The tabs are the bottom card; "Add habit" slides up over them.
 */
export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts(fontFiles);

  // Render nothing until fonts are ready, so text never "jumps" between fonts.
  // If loading fails, carry on with the system font rather than a blank app.
  if (!fontsLoaded && !fontError) return null;

  return (
    <AuthProvider>
      <StatusBar style="dark" />
      <RootStack />
    </AuthProvider>
  );
}

/**
 * Which screens you can reach depends on whether you're signed in.
 * Stack.Protected hides a group of screens when its guard is false and
 * sends you to `redirectTo` instead, so a signed-out person can never
 * land on Home, and a signed-in person skips Welcome.
 */
function RootStack() {
  const { session, loading, preview } = useAuth();
  if (loading) return null; // checking the saved sign-in: a split second

  // Preview mode (no Supabase settings yet) opens the app with sample data.
  const canUseApp = Boolean(session) || preview;

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Protected guard={canUseApp} redirectTo="/welcome">
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="habits/new" options={{ presentation: 'modal' }} />
        <Stack.Screen name="habits/[id]" />
        <Stack.Screen name="habits/[id]/focus" options={{ presentation: 'fullScreenModal' }} />
        <Stack.Screen name="memories/[habitId]" />
        <Stack.Screen name="wrap" />
        <Stack.Screen name="jar" />
      </Stack.Protected>
      <Stack.Protected guard={!session} redirectTo="/">
        <Stack.Screen name="welcome" />
      </Stack.Protected>
      <Stack.Screen name="auth/callback" />
    </Stack>
  );
}
