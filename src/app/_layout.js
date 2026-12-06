import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { fontFiles } from '@/theme/fonts';
import { colors } from '@/theme/tokens';

/**
 * Root layout: wraps every screen in the app.
 *
 * Expo Router turns files in src/app/ into routes:
 *   (tabs)/index.js    → "/"            (Today)
 *   habits/new.js      → "/habits/new"  (Add habit)
 *   welcome.js         → "/welcome"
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
    <>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="habits/new" options={{ presentation: 'modal' }} />
        <Stack.Screen name="habits/[id]" />
        <Stack.Screen name="memories/[habitId]" />
        <Stack.Screen name="wrap" />
        <Stack.Screen name="jar" />
        <Stack.Screen name="welcome" />
      </Stack>
    </>
  );
}
